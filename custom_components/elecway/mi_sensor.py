"""Read-only microinverter entities. Missing counters are unavailable, not zero."""

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.const import EntityCategory
from homeassistant.helpers.device_registry import DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .mi_coordinator import MiCoordinator

MEASURE = SensorStateClass.MEASUREMENT
INCREASING = SensorStateClass.TOTAL_INCREASING
VOLTAGE = ("V", SensorDeviceClass.VOLTAGE, MEASURE)
POWER = ("W", SensorDeviceClass.POWER, MEASURE)
ENERGY = ("kWh", SensorDeviceClass.ENERGY, INCREASING)
RAW = (None, None, None)
GRID = {
    "grid_v": VOLTAGE,
    "grid_hz": ("Hz", SensorDeviceClass.FREQUENCY, MEASURE),
    "power_w": POWER,
    "energy_kwh": ENERGY,
}
CHANNEL = {
    "out_w": POWER,
    "dc_v": VOLTAGE,
    "dc_a": ("A", SensorDeviceClass.CURRENT, MEASURE),
    "temp_c": ("°C", SensorDeviceClass.TEMPERATURE, MEASURE),
    "energy_kwh": ENERGY,
    "day_kwh": ("kWh", SensorDeviceClass.ENERGY, None),
    "status_raw": RAW,
    "error_raw": RAW,
    "warning_raw": RAW,
}


def async_setup_mi_sensors(coordinator: MiCoordinator, add: AddConfigEntryEntitiesCallback) -> None:
    info = coordinator.info
    entities = []
    for key in GRID:
        if key == "power_w" and info.power_scope != "per_channel":
            continue
        if key == "energy_kwh" and info.energy_scope != "per_channel":
            continue
        entities.append(MiSensor(coordinator, key))
    for channel in range(1, info.count + 1):
        entities.extend(MiSensor(coordinator, key, channel) for key in CHANNEL)
    add(entities)


class MiSensor(CoordinatorEntity[MiCoordinator], SensorEntity):
    """Use the hardware channel ID, never its position in a status array."""

    _attr_has_entity_name = True

    def __init__(self, coordinator: MiCoordinator, key: str, channel: int | None = None) -> None:
        super().__init__(coordinator)
        info = coordinator.info
        self._key = f"ch{channel}_{key}" if channel else key
        self._attr_unique_id = f"{info.uid}_{self._key}"
        self._attr_translation_key = f"mi_ch_{key}" if channel else f"mi_{key}"
        if channel:
            self._attr_translation_placeholders = {"channel": str(channel)}
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, info.uid)},
            manufacturer="Elecway",
            name=f"Elecway MI {info.sn}",
            model=info.model,
            serial_number=info.sn,
            sw_version=f"ESP32 {info.net_fw} / MCU {info.mcu_fw}",
        )
        (self._attr_native_unit_of_measurement, self._attr_device_class, self._attr_state_class) = (
            CHANNEL if channel else GRID
        )[key]
        if self._attr_state_class is None:
            self._attr_entity_category = EntityCategory.DIAGNOSTIC

    @property
    def available(self) -> bool:
        return super().available and self._key in self.coordinator.data

    @property
    def native_value(self) -> float | int | None:
        return self.coordinator.data.get(self._key)
