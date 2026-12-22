"""Discover only EwayMI HTTP instances, leaving probing to the selected flow."""

import asyncio
import re
from ipaddress import IPv4Address

from homeassistant.components.zeroconf import (
    async_get_async_instance,
    info_from_service,
)
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.service_info.zeroconf import ZeroconfServiceInfo
from zeroconf import ServiceStateChange
from zeroconf.asyncio import AsyncServiceBrowser, AsyncServiceInfo

from .const import SERVICE_TYPE
from .mi_api import valid_mac


def service_mac(name: str) -> str | None:
    match = re.fullmatch(r"ewaymi-([0-9a-f]{12})\." + re.escape(SERVICE_TYPE), name.lower())
    if match and valid_mac(mac := match[1].upper()):
        return mac
    return None


def mi_endpoint(service: ZeroconfServiceInfo) -> tuple[str, int, str] | None:
    if service.type != SERVICE_TYPE or not (mac := service_mac(service.name)) or not service.port:
        return None
    for ip in (service.ip_address, *service.ip_addresses):
        if isinstance(ip, IPv4Address) and not ip.is_unspecified and not ip.is_multicast:
            return str(ip), service.port, mac
    return None


async def async_discover_mi(hass: HomeAssistant) -> dict[str, tuple[str, int, str]]:
    aiozc = await async_get_async_instance(hass)
    names: set[str] = set()

    @callback
    def changed(zeroconf, service_type, name, state_change):
        if service_mac(name):
            if state_change is ServiceStateChange.Removed:
                names.discard(name)
            else:
                names.add(name)

    browser = AsyncServiceBrowser(aiozc.zeroconf, SERVICE_TYPE, handlers=[changed])
    try:
        await asyncio.sleep(3)
    finally:
        await browser.async_cancel()

    async def resolve(name):
        info = AsyncServiceInfo(SERVICE_TYPE, name)
        if await info.async_request(aiozc.zeroconf, 2000) and (service := info_from_service(info)):
            return mi_endpoint(service)
        return None

    results = await asyncio.gather(*(resolve(name) for name in sorted(names)))
    return {f"mi_{item[2]}": item for item in results if item}
