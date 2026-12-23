"""Exercise the ESP32 v1 contract using real HA flows and loopback HTTP."""

import json
from dataclasses import replace
from ipaddress import ip_address
from pathlib import Path

import pytest
from aiohttp import web
from homeassistant.config_entries import SOURCE_USER, SOURCE_ZEROCONF, ConfigEntryState
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.data_entry_flow import FlowResultType

from . import test_ct_single_phase, test_plug

# Use the original loopback firmware simulators in the mixed-device test.
legacy_server = test_ct_single_phase.legacy_server
plug_server = test_plug.plug_server

pytestmark = pytest.mark.usefixtures("socket_enabled", "mock_discover")
UID = "mi_020000000001"
MANUAL = "__elecway_mi_manual__"
FIXTURES = Path(__file__).parent / "fixtures" / "mi"


@pytest.fixture
async def mi(aiohttp_server, discovery):
    device = {key: json.loads((FIXTURES / f"{key}.json").read_text()) for key in ("info", "status")}
    calls = device["calls"] = []

    async def get(request):
        calls.append(request.path)
        assert not request.query
        if "malformed" in device:
            return web.Response(body=device["malformed"])
        if code := device.get("code"):
            return web.Response(status=code, headers={"Location": "/unexpected"})
        if request.path == "/rpc/MicroInv.GetDeviceInfo":
            return web.json_response(device["info"])
        assert request.path == "/rpc/MicroInv.GetStatus"
        return web.json_response(device["status"])

    app = web.Application()
    app.router.add_get("/{path:.*}", get)
    server = await aiohttp_server(app)
    host = ip_address("127.0.0.1")
    device["address"] = {"host": str(host), "port": server.port}
    device["service"] = replace(
        discovery,
        name="EwayMI-020000000001._http._tcp.local.",
        port=server.port,
        ip_address=host,
        ip_addresses=[ip_address("::1"), host],
    )
    return device


async def manual(hass, mi):
    flow = hass.config_entries.flow
    result = await flow.async_init("elecway", context={"source": SOURCE_USER})
    result = await flow.async_configure(result["flow_id"], {"device": MANUAL})
    assert result["step_id"] == "mi"
    return await flow.async_configure(result["flow_id"], mi["address"])


async def discover(hass, mi):
    return await hass.config_entries.flow.async_init(
        "elecway", context={"source": SOURCE_ZEROCONF}, data=mi["service"]
    )


async def setup(hass, mi, start=manual):
    result = await start(hass, mi)
    assert result["step_id"] == "mi_confirm"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["type"] is FlowResultType.CREATE_ENTRY
    await hass.async_block_till_done()
    entry = result["result"]
    assert entry.unique_id == UID and entry.data["serial"] == "000000001"
    assert entry.data["device_type"] == "microinverter"
    assert entry.state is ConfigEntryState.LOADED
    return entry


@pytest.fixture
def reading(hass, entity_registry):
    def get(key):
        entity_id = entity_registry.async_get_entity_id("sensor", "elecway", f"{UID}_{key}")
        return hass.states.get(entity_id) if entity_id else None

    return get


async def test_readonly(hass, mi, reading, entity_registry, device_registry):
    entry = await setup(hass, mi)
    device = device_registry.async_get_device_by_identifier(("elecway", UID), entry.entry_id)
    assert device.serial_number == "000000001"
    assert device.model == mi["info"]["model"]
    assert {e.domain for e in entity_registry.entities.values() if e.device_id == device.id} == {
        "sensor"
    }
    assert entry.runtime_data.update_interval.total_seconds() == 5
    for key, value in (
        ("power_w", 520),
        ("energy_kwh", 128.42),
        ("ch2_energy_kwh", 68.3),
        ("ch1_day_kwh", 0.82),
        ("grid_v", 230.1),
        ("grid_hz", 50),
        ("ch1_status_raw", 27),
        ("ch1_error_raw", 0),
        ("ch2_dc_v", 37.1),
    ):
        assert float(reading(key).state) == value
    assert reading("energy_kwh").attributes["state_class"] == "total_increasing"
    assert "state_class" not in reading("ch1_day_kwh").attributes
    assert reading("ch1_dc_a").state == STATE_UNKNOWN
    mi["calls"].clear()
    mi["status"]["channels"].reverse()
    mi["status"]["channels"][1].update(out_w=0, temp_c=-5, dc_a=0)
    await entry.runtime_data.async_refresh()
    assert mi["calls"] == ["/rpc/MicroInv.GetStatus"]
    assert float(reading("ch1_out_w").state) == float(reading("ch1_dc_a").state) == 0
    assert float(reading("power_w").state) == 300
    assert float(reading("ch1_temp_c").state) == -5
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_dc_current_upgrade_in_place(hass, mi, reading):
    """A firmware update supplies amperes without changing either entity ID."""
    mi["info"].update(power_scope="unknown", energy_scope="unknown")
    entry = await setup(hass, mi)
    keys = ("ch1_dc_a", "ch2_dc_a")
    ids = [reading(key).entity_id for key in keys]
    assert all(reading(key).state == STATE_UNKNOWN for key in keys)
    for channel, amps in zip(mi["status"]["channels"], (0.0, 9.37), strict=True):
        channel["dc_a"] = amps
    mi["status"]["channels"].reverse()
    mi["status"]["seq"] = 1
    await entry.runtime_data.async_refresh()
    for key, entity_id, amps in zip(keys, ids, (0.0, 9.37), strict=True):
        sensor = reading(key)
        assert sensor.entity_id == entity_id
        assert float(sensor.state) == amps
        assert sensor.attributes["unit_of_measurement"] == "A"
        assert sensor.attributes["state_class"] == "measurement"
        assert sensor.attributes["device_class"] == "current"
    mi["status"]["channels"][0]["dc_a"] = None
    await entry.runtime_data.async_refresh()
    assert reading("ch2_dc_a").state == STATE_UNKNOWN
    assert float(reading("ch1_dc_a").state) == 0
    await hass.config_entries.async_unload(entry.entry_id)


@pytest.mark.parametrize(("power", "energy"), [(False, False), (False, True), (True, False)])
async def test_scope(hass, mi, reading, power, energy):
    if not power:
        mi["info"]["power_scope"] = "unknown"
    if not energy:
        mi["info"]["energy_scope"] = "unknown"
    await setup(hass, mi, discover)
    assert (reading("power_w") is not None) == power
    assert (reading("energy_kwh") is not None) == energy
    assert float(reading("ch1_out_w").state) == 220
    assert (await manual(hass, mi))["reason"] == "already_configured"


async def test_energy_rollback_even_when_total_increases(hass, mi, reading):
    entry = await setup(hass, mi)
    a, b = mi["status"]["channels"]
    a["energy_wh"] = 60000
    b["energy_wh"] += 1000
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    for key in ("ch1_energy_kwh", "energy_kwh"):
        assert reading(key).state == STATE_UNAVAILABLE
    assert float(reading("ch2_energy_kwh").state) == 69.3
    assert float(reading("power_w").state) == 520
    a["energy_wh"] = 60120
    await entry.runtime_data.async_refresh()
    assert float(reading("energy_kwh").state) == 129.42


@pytest.mark.parametrize(
    "bad",
    [
        {"mac": "020000000003"},
        {"sn": "other"},
        {"sample_age_ms": 10001},
        {"api": True},
        {"seq": -1},
        {"grid_v": "0"},
        {"channels": []},
    ],
)
async def test_recover(hass, mi, reading, bad):
    entry = await setup(hass, mi)
    original = mi["status"]
    mi["status"] = {**original, **bad}
    await entry.runtime_data.async_refresh()
    assert reading("power_w").state == STATE_UNAVAILABLE
    mi["status"] = original
    mi["calls"].clear()
    await entry.runtime_data.async_refresh()
    assert mi["calls"] == ["/rpc/MicroInv.GetDeviceInfo", "/rpc/MicroInv.GetStatus"]
    assert float(reading("power_w").state) == 520


@pytest.mark.parametrize(
    "bad",
    [
        {"id": 2},
        {"id": 0},
        {"out_w": None},
        {"dc_a": False},
        {"energy_wh": -1},
        {"warning_raw": 256},
        {"temp_c": 1e300},
    ],
)
async def test_invalid_channel(hass, mi, bad):
    mi["status"]["channels"][0].update(bad)
    assert (await manual(hass, mi))["errors"]["base"] == "mi_invalid"


@pytest.mark.parametrize(
    ("code", "error"), [(403, "mi_denied"), (503, "mi_not_ready"), (302, "cannot_connect")]
)
async def test_http(hass, mi, code, error):
    mi["code"] = code
    assert (await manual(hass, mi))["errors"]["base"] == error
    assert mi["calls"] == ["/rpc/MicroInv.GetDeviceInfo"]


async def test_identity_change_before_confirm(hass, mi):
    result = await manual(hass, mi)
    mi["status"]["sn"] = mi["info"]["sn"] = "other"
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["reason"] == "mi_identity"
    assert not hass.config_entries.async_entries("elecway")


async def test_rediscovery(hass, mi):
    entry = await setup(hass, mi)
    hass.config_entries.async_update_entry(entry, data={**entry.data, "port": 1234})
    mi["status"]["sn"] = mi["info"]["sn"] = "other"
    assert (await discover(hass, mi))["reason"] == "mi_identity"
    assert entry.data["port"] == 1234
    mi["status"]["sn"] = mi["info"]["sn"] = "000000001"
    assert (await discover(hass, mi))["reason"] == "already_configured"
    await hass.async_block_till_done()
    assert entry.data["port"] == mi["service"].port
    assert entry.state is ConfigEntryState.LOADED
    assert len(hass.config_entries.async_entries("elecway")) == 1


async def test_wrong_service_identity(hass, mi):
    mi["service"] = replace(mi["service"], name="EwayMI-020000000003._http._tcp.local.")
    assert (await discover(hass, mi))["reason"] == "mi_identity"


@pytest.mark.parametrize("count", [1, 3, 4])
async def test_channel_count(hass, mi, reading, count):
    mi["info"]["channel_count"] = count
    sample = mi["status"]["channels"][0]
    mi["status"]["channels"] = [
        dict(sample, id=i, out_w=i, energy_wh=i) for i in range(count, 0, -1)
    ]
    await setup(hass, mi)
    expected = sum(range(count + 1))
    assert float(reading("power_w").state) == expected
    assert float(reading("energy_kwh").state) == expected / 1000
    assert float(reading(f"ch{count}_out_w").state) == count
    assert reading(f"ch{count + 1}_out_w") is None


@pytest.mark.parametrize(
    "invalid",
    [
        {"type": "storage"},
        {"channel_count": 5},
        {"sn": 123},
        {"mac": "000000000000"},
        {"mac": "F008D1D8B8B8"},
        {"mac": "FFFFFFFFFFFF"},
        {"energy_scope": "unsupported"},
    ],
)
async def test_bad_info(hass, mi, invalid):
    mi["info"].update(invalid)
    assert (await manual(hass, mi))["errors"]["base"] == "mi_invalid"
    assert len(mi["calls"]) == 1


async def test_manual_rebind(hass, mi):
    entry = await setup(hass, mi)
    hass.config_entries.async_update_entry(entry, data={**entry.data, "port": 1234})
    result = await manual(hass, mi)
    assert result["step_id"] == "mi_confirm"
    assert entry.data["port"] == 1234
    result = await hass.config_entries.flow.async_configure(result["flow_id"], {})
    assert result["reason"] == "mi_rebound"
    await hass.async_block_till_done()
    assert entry.data["port"] == mi["service"].port
    assert hass.config_entries.async_entries("elecway") == [entry]


async def test_picker(hass, mi, mock_mi_mdns_discovery):
    from unittest.mock import AsyncMock, patch

    from zeroconf import ServiceStateChange

    from custom_components.elecway.mi_discovery import async_discover_mi

    def created(zc, service_type, handlers):
        for name in (
            "EwayCT-123._http._tcp.local.",
            "EwayPlug-123._http._tcp.local.",
            "EwayMI-020000000001._etc._udp.local.",
            mi["service"].name,
        ):
            handlers[0](zc, service_type, name, ServiceStateChange.Added)
        return AsyncMock()

    module = "custom_components.elecway.mi_discovery"
    with (
        patch(module + ".async_get_async_instance"),
        patch(module + ".AsyncServiceBrowser", side_effect=created),
        patch(module + ".asyncio.sleep"),
        patch(module + ".AsyncServiceInfo") as info,
        patch(module + ".info_from_service", return_value=mi["service"]),
    ):
        info.return_value.async_request = AsyncMock(return_value=True)
        mock_mi_mdns_discovery.return_value = await async_discover_mi(hass)
        info.assert_called_once_with(mi["service"].type, mi["service"].name)
    flow = hass.config_entries.flow
    result = await flow.async_init("elecway", context={"source": SOURCE_USER})
    assert not mi["calls"]
    result = await flow.async_configure(result["flow_id"], {"device": UID})
    assert result["step_id"] == "mi_confirm"
    assert result["description_placeholders"]["serial"] == "000000001"


async def test_discovery_failure_isolated(hass, mock_mi_mdns_discovery, mock_client):
    from .conftest import SERIAL

    mock_mi_mdns_discovery.side_effect = TimeoutError
    flow = hass.config_entries.flow
    result = await flow.async_init("elecway", context={"source": SOURCE_USER})
    result = await flow.async_configure(result["flow_id"], {"device": SERIAL})
    assert result["step_id"] == "confirm"


async def test_remove_resets_baseline(hass, mi, reading):
    entry = await setup(hass, mi)
    from custom_components.elecway.mi_coordinator import energy_store

    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert await energy_store(hass, entry).async_load() is None
    for channel in mi["status"]["channels"]:
        channel["energy_wh"] = 0
    await setup(hass, mi)
    assert float(reading("energy_kwh").state) == 0


async def test_reboot_scope_change(hass, mi, reading):
    entry = await setup(hass, mi)
    mi["status"]["seq"] = 0
    mi["info"].update(power_scope="unknown", energy_scope="unknown")
    await entry.runtime_data.async_refresh()
    assert reading("power_w").state == reading("energy_kwh").state == STATE_UNAVAILABLE
    assert float(reading("ch1_out_w").state) == 220


async def test_mixed_devices(
    hass, mi, reading, config_entry, mock_client, updates, plug_server, legacy_server
):
    """Exercise all four entry types together while the MI goes offline."""
    from aioelecway import Telemetry

    from .conftest import DATA, SERIAL

    config_entry.add_to_hass(hass)  # legacy storage, no device_type
    assert await hass.config_entries.async_setup(config_entry.entry_id)
    plug, plug_state = plug_server
    plug_entry = await test_plug.add_manual(hass, plug)
    ct, ct_state = legacy_server
    flow = hass.config_entries.flow
    result = await flow.async_init("elecway", context={"source": SOURCE_USER})
    result = await flow.async_configure(result["flow_id"], {"device": "__elecway_ct_manual__"})
    result = await flow.async_configure(result["flow_id"], {"host": "127.0.0.1", "port": ct.port})
    ct_entry = result["result"]
    entry = await setup(hass, mi)
    assert len(hass.config_entries.async_entries("elecway")) == 4
    mi["code"] = 503
    await entry.runtime_data.async_refresh()
    assert reading("grid_v").state == STATE_UNAVAILABLE
    ct_state["calls"].clear()
    await ct_entry.runtime_data.async_refresh()
    assert ("GET", "EM1.GetStatus") in ct_state["calls"]
    assert float(hass.states.get("sensor.elecway_ct_12345678901_active_power").state) == -100.5
    await plug_entry.runtime_data.async_set_output(False)
    assert plug_state["status"]["output"] is False
    assert hass.states.get("switch.elecway_plug_sp25100100001").state == "off"
    assert await hass.config_entries.async_unload(entry.entry_id)
    updates.put_nowait(replace(DATA, telemetry=Telemetry(output_power=321)))
    await hass.async_block_till_done()
    assert float(hass.states.get(f"sensor.elecway_{SERIAL.lower()}_output_power").state) == 321
    mock_client.disconnect.assert_not_awaited()
    assert all(e.state is ConfigEntryState.LOADED for e in (plug_entry, ct_entry, config_entry))


async def test_esp32_c_maximum_frame(hass, mi, reading):
    """Four-channel output of the host C formatter test, including wire limits."""
    mi["info"].update(channel_count=4, energy_scope="unknown", power_scope="unknown")
    mi["status"] = json.loads((FIXTURES / "maximum.json").read_text())
    await setup(hass, mi)
    assert float(reading("ch4_out_w").state) == 6553.5
    assert float(reading("ch3_dc_a").state) == 12.34
    assert float(reading("ch2_temp_c").state) == -3276.8
    assert float(reading("ch4_day_kwh").state) == 4294967.295
    assert float(reading("ch4_error_raw").state) == 255
    assert reading("power_w") is None and reading("energy_kwh") is None


@pytest.mark.parametrize("payload", [b"not JSON", b"[]", b" " * 1536 + b"{}"])
async def test_invalid_body(hass, mi, payload):
    mi["malformed"] = payload
    assert (await manual(hass, mi))["errors"]["base"] == "mi_invalid"


@pytest.mark.parametrize("host", ["127.0.0.1/path", "0.0.0.0", "::1", "224.0.0.251"])
async def test_invalid_address(hass, mi, host):
    mi["address"]["host"] = host
    assert (await manual(hass, mi))["errors"]["base"] == "mi_address"
    assert not mi["calls"]


async def test_chinese_name(hass, mi, reading):
    hass.config.language = "zh-Hans"
    await setup(hass, mi)
    assert "第 2 路输出功率" in reading("ch2_out_w").attributes["friendly_name"]


async def test_changed_address_during_poll(hass, mi, reading):
    from unittest.mock import patch

    from custom_components.elecway.mi_api import MiClient

    entry = await setup(hass, mi)
    original = MiClient.status

    async def move(client, info):
        result = await original(client, info)
        hass.config_entries.async_update_entry(entry, data={**entry.data, "port": 1234})
        return result

    with patch.object(MiClient, "status", move):
        await entry.runtime_data.async_refresh()
    assert reading("grid_v").state == STATE_UNAVAILABLE
