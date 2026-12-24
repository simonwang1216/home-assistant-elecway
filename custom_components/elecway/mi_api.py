"""Read-only client for the ESP32 MicroInv v1 snapshot protocol."""

import asyncio
import json
import re
from dataclasses import dataclass
from ipaddress import IPv4Address
from typing import Any

from aiohttp import ClientError, ClientSession
from homeassistant.config_entries import ConfigEntry

from .const import (
    CONF_DEVICE_TYPE,
    CONF_MAC,
    CONF_SERIAL,
    DEVICE_TYPE_MI,
    PLUG_PLACEHOLDER_MAC,
)


class MiError(Exception):
    """A safe config flow translation key, never a device-provided message."""

    def __init__(self, reason: str = "mi_invalid") -> None:
        super().__init__(reason)
        self.reason = reason


def valid_mac(value: str) -> bool:
    return (
        isinstance(value, str)
        and re.fullmatch("[0-9A-F]{12}", value) is not None
        and value not in ("000000000000", PLUG_PLACEHOLDER_MAC)
        and not int(value[:2], 16) & 1
    )


def _uint(value: Any, maximum: int = 0xFFFFFFFF) -> bool:
    return type(value) is int and 0 <= value <= maximum


def _measurement(value: Any, minimum: float = 0, maximum: float = 6553.5) -> bool:
    # The wire values originate in scaled 16-bit integers. Bounds reject NaN/Inf.
    return type(value) in (int, float) and minimum <= value <= maximum


def _label(value: Any, limit: int) -> bool:
    return (
        isinstance(value, str)
        and 0 < len(value) <= limit
        and value.isascii()
        and value.isprintable()
        and bool(value.strip())
    )


@dataclass(frozen=True)
class MiInfo:
    mac: str
    sn: str
    model: str
    count: int
    net_fw: str
    mcu_fw: str
    power_scope: str
    energy_scope: str

    @property
    def uid(self) -> str:
        return f"mi_{self.mac}"

    @property
    def identity(self) -> dict[str, Any]:
        return {
            CONF_DEVICE_TYPE: DEVICE_TYPE_MI,
            CONF_MAC: self.mac,
            CONF_SERIAL: self.sn,
            "model": self.model,
            "channel_count": self.count,
        }

    def matches(self, entry: ConfigEntry) -> bool:
        return entry.unique_id == self.uid and self.identity.items() <= entry.data.items()


def parse_info(data: dict) -> MiInfo:
    count = data.get("channel_count")
    if (
        data.get("type") != DEVICE_TYPE_MI
        or not _uint(count, 4)
        or count == 0
        or not _label(data.get("model"), 19)
        or any(not _label(data.get(key), 16) for key in ("net_fw", "mcu_fw"))
        or any(
            data.get(key) not in ("per_channel", "unknown")
            for key in ("power_scope", "energy_scope")
        )
    ):
        raise MiError()
    return MiInfo(
        data["mac"],
        data["sn"],
        data["model"],
        count,
        data["net_fw"],
        data["mcu_fw"],
        data["power_scope"],
        data["energy_scope"],
    )


def validate_status(data: dict, info: MiInfo) -> None:
    if data["mac"] != info.mac or data["sn"] != info.sn:
        raise MiError("mi_identity")
    channels = data.get("channels")
    if (
        not _uint(data.get("sample_age_ms"), 10000)
        or not _uint(data.get("seq"))
        or not all(_measurement(data.get(key)) for key in ("grid_v", "grid_hz"))
        or not isinstance(channels, list)
        or len(channels) != info.count
    ):
        raise MiError()
    seen = set()
    for ch in channels:
        if (
            not isinstance(ch, dict)
            or not _uint(ch.get("id"), info.count)
            or ch["id"] == 0
            or ch["id"] in seen
            or not _measurement(ch.get("out_w"))
            or not _measurement(ch.get("dc_v"))
            or (ch.get("dc_a") is not None and not _measurement(ch["dc_a"], 0, 655.35))
            or not _measurement(ch.get("temp_c"), -3276.8, 3276.7)
            or not _uint(ch.get("day_wh"))
            or not _uint(ch.get("energy_wh"), 2**53 - 1)
            or not all(_uint(ch.get(k), 255) for k in ("status_raw", "error_raw", "warning_raw"))
        ):
            raise MiError()
        seen.add(ch["id"])


class MiClient:
    """Use HA's shared connection pool with a bounded timeout and response size."""

    def __init__(self, session: ClientSession, host: str, port: int) -> None:
        try:
            address = IPv4Address(host)
        except ValueError as err:
            raise MiError("mi_address") from err
        if (
            address.is_multicast
            or address.is_unspecified
            or address.is_reserved
            or not _uint(port, 65535)
            or not port
        ):
            raise MiError("mi_address")
        self.session = session
        self.base = f"http://{address}:{port}/rpc/MicroInv."

    async def _get(self, method: str) -> dict:
        try:
            async with (
                asyncio.timeout(3),
                self.session.get(self.base + method, allow_redirects=False) as response,
            ):
                if response.status == 403:
                    raise MiError("mi_denied")
                if response.status == 503:
                    raise MiError("mi_not_ready")
                if response.status != 200:
                    raise MiError("cannot_connect")
                body = bytearray()
                async for chunk in response.content.iter_chunked(1536):
                    body.extend(chunk)
                    if len(body) > 1536:
                        raise MiError()
                data = json.loads(body)
        except (ClientError, TimeoutError) as err:
            raise MiError("cannot_connect") from err
        except (ValueError, RecursionError) as err:
            raise MiError() from err
        if (
            not isinstance(data, dict)
            or not _uint(data.get("api"))
            or data["api"] != 1
            or not valid_mac(data.get("mac"))
            or not _label(data.get("sn"), 17)
        ):
            raise MiError()
        return data

    async def info(self) -> MiInfo:
        return parse_info(await self._get("GetDeviceInfo"))

    async def status(self, info: MiInfo) -> dict:
        data = await self._get("GetStatus")
        validate_status(data, info)
        return data
