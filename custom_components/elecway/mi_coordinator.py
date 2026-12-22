"""One verified snapshot per inverter, independent of the number of entities."""

from datetime import timedelta

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import CONF_HOST, CONF_PORT
from homeassistant.core import HomeAssistant
from homeassistant.helpers.aiohttp_client import async_get_clientsession
from homeassistant.helpers.storage import Store
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import DOMAIN, LOGGER
from .mi_api import MiClient, MiError, MiInfo

Readings = dict[str, float | int | None]


def energy_store(hass: HomeAssistant, entry: ConfigEntry) -> Store[dict[str, int]]:
    return Store(hass, 1, f"{DOMAIN}.mi_energy.{entry.entry_id}", atomic_writes=True)


class MiCoordinator(DataUpdateCoordinator[Readings]):
    """Pin the identity and keep per-channel energy watermarks across reloads."""

    def __init__(self, hass: HomeAssistant, entry: ConfigEntry) -> None:
        super().__init__(
            hass,
            LOGGER,
            name=entry.unique_id,
            config_entry=entry,
            update_interval=timedelta(seconds=5),
            always_update=False,
        )
        self.entry = entry
        self.info: MiInfo
        self._seq: int | None = None
        self._store = energy_store(hass, entry)
        self._high: dict[str, int] = {}
        self._pending = False
        self._closed = False

    async def _async_setup(self) -> None:
        self._high = await self._store.async_load() or {}

    def _checkpoint(self) -> dict[str, int]:
        self._pending = False
        return self._high.copy()

    async def async_shutdown(self) -> None:
        self._closed = True
        await super().async_shutdown()
        if self._pending:
            await self._store.async_save(self._checkpoint())

    async def _async_update_data(self) -> Readings:
        data = self.entry.data
        try:
            client = MiClient(async_get_clientsession(self.hass), data[CONF_HOST], data[CONF_PORT])
            if self._seq is None or not self.last_update_success:
                info = await client.info()
                if not info.matches(self.entry):
                    raise MiError("mi_identity")
            else:
                info = self.info
            status = await client.status(info)
            # A reboot (or seq wrap) can change the firmware's measurement scope.
            if self.last_update_success and self._seq is not None and status["seq"] < self._seq:
                info = await client.info()
                if not info.matches(self.entry):
                    raise MiError("mi_identity")
            if self._closed or self.entry.data is not data:
                raise MiError("mi_identity")
        except MiError as err:
            raise UpdateFailed(f"MicroInv: {err.reason}") from err

        self.info = info
        self._seq = status["seq"]
        return self._readings(info, status)

    def _readings(self, info: MiInfo, status: dict) -> Readings:
        result = {key: status[key] for key in ("grid_v", "grid_hz")}
        channels = status["channels"]
        if info.power_scope == "per_channel":
            result["power_w"] = round(sum(ch["out_w"] for ch in channels), 1)

        total_wh = 0
        continuous = True
        for ch in channels:
            key = str(ch["id"])
            prefix = f"ch{key}_"
            for field in (
                "out_w",
                "dc_v",
                "dc_a",
                "temp_c",
                "status_raw",
                "warning_raw",
                "error_raw",
            ):
                result[prefix + field] = ch.get(field)
            result[prefix + "day_kwh"] = ch["day_wh"] / 1000
            wh = ch["energy_wh"]
            previous = self._high.get(key)
            if previous is not None and wh < previous:
                # Omit only this counter and the aggregate, even if other channels
                # increased enough to mask the loss. Never infer a meter reset.
                continuous = False
                continue
            result[prefix + "energy_kwh"] = wh / 1000
            total_wh += wh
            if previous != wh:
                self._high[key] = wh
                if not self._pending:
                    # Coalesce frequent increments without postponing indefinitely.
                    self._pending = True
                    self._store.async_delay_save(self._checkpoint, 60)
        if continuous and info.energy_scope == "per_channel":
            result["energy_kwh"] = total_wh / 1000
        return result
