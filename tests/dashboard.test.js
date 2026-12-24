const assert = require("node:assert/strict");
const test = require("node:test");

global.HTMLElement = class {};
global.window = {};
const components = new Map();
global.customElements = {
  get: tag => components.get(tag),
  define: (tag, component) => components.set(tag, component),
};
require("../custom_components/elecway/www/elecway-dashboard.js");
const strategy = components.get("ll-strategy-dashboard-elecway");

test("Elecway icon set contains five distinct 24px SVG paths", async () => {
  const icons = window.customIcons.elecway;
  const names = (await icons.getIconList()).map(item => item.name).sort();
  assert.deepEqual(names, ["ct", "microinverter", "plug", "solar", "storage"]);
  const paths = new Set();
  for (const name of names) {
    const { path, viewBox } = await icons.getIcon(name);
    assert.equal(viewBox, "0 0 24 24");
    assert.match(path, /^[Mm]/);
    paths.add(path);
  }
  assert.equal(paths.size, names.length);
});

test("storage distinguishes PV and battery metrics", async () => {
  const devices = [{ id: "storage", identifiers: [["elecway", "storage"]] }];
  const entities = ["pv_power", "battery_power", "pv_daily_generation"].map(key => ({
    platform: "elecway", device_id: "storage", translation_key: key,
    entity_id: `sensor.${key}`, unique_id: `storage_${key}`,
  }));
  const { views } = await strategy.generate({}, {
    callWS: ({ type }) => type === "config/device_registry/list" ? devices : entities,
  });
  const cards = views[0].sections.flatMap(section => section.cards);
  const live = cards.find(card => card.type === "custom:elecway-live-power");
  assert.deepEqual(live.entities.map(item => item.icon), ["elecway:solar", "elecway:storage"]);
  const energy = cards.find(card => card.type === "custom:elecway-energy");
  assert.equal(energy.groups[0].icon, "elecway:solar");
});

for (const { fields, live, history, energy } of [
  {
    fields: ["em1:0_act_power", "temperature:0_tc", "em1data:0_total_act_energy"],
    live: [0, 1], history: [0], energy: [2],
  },
  {
    fields: ["em:0_total_act_power", "em:0_a_voltage", "emdata:0_total_act",
      "em:1_a_act_power", "emdata:1_total_act_ret"],
    live: [0, 1, 3], history: [0, 3], energy: [2, 4],
  },
]) {
  test(`dashboard includes CT readings for ${fields[0]} alongside storage and plug`, async () => {
    const registry = { storage: ["battery_soc"], ct_meter: fields, plug_outlet: ["power"] };
    const devices = Object.keys(registry).map(id => ({ id, identifiers: [["elecway", id]] }));
    const entities = devices.flatMap(({ id }) => registry[id].map((field, i) => ({
      platform: "elecway", device_id: id, unique_id: `${id}_${field}`, entity_id: `sensor.${id}_${i}`,
    })));
    const { views } = await strategy.generate({}, {
      callWS: ({ type }) => type === "config/device_registry/list" ? devices : entities,
    });
    assert.deepEqual(views.map(view => view.path), ["ct_meter", "plug_outlet", "storage"]);
    assert.deepEqual(views.map(view => view.icon), ["elecway:ct", "elecway:plug", "elecway:storage"]);
    const cards = views[0].sections.flatMap(section => section.cards);
    const readings = type => cards.filter(card => card.type === type)
      .flatMap(card => card.entities.map(item => item.entity));
    const ids = indices => indices.map(i => `sensor.ct_meter_${i}`);
    assert.deepEqual(readings("custom:elecway-live-power"), ids(live));
    assert.deepEqual(readings("custom:elecway-power-history"), ids(history));
    const stats = cards.find(card => card.type === "custom:elecway-energy");
    assert.deepEqual(stats.groups.flatMap(group => group.values), ids(energy));
  });
}

for (const disabled of [false, true]) {
  test(`plug export precedes import, import disabled = ${disabled}`, async () => {
    const id = "plug_SP_01";
    const devices = [{ id, identifiers: [["elecway", id]] }];
    const entities = ["power", "export_energy", "energy"].map(field => ({
      platform: "elecway", device_id: id, unique_id: `${id}_${field}`,
      entity_id: `sensor.${field}`, disabled_by: disabled && field === "energy" ? "user" : null,
    }));
    const { views } = await strategy.generate({}, {
      callWS: ({ type }) => type === "config/device_registry/list" ? devices : entities,
    });
    const stats = views[0].sections.flatMap(section => section.cards)
      .find(card => card.type === "custom:elecway-energy");
    const expected = [["Export energy", "sensor.export_energy"]];
    if (!disabled) expected.unshift(["Import energy", "sensor.energy"]);
    assert.deepEqual(stats.groups.map(group => [group.name, ...group.values]), expected);
  });
}

for (const totals of [false, true]) {
  test(`microinverter registry mapping, totals = ${totals}`, async () => {
    const id = "mi_020000000001";
    const devices = [id, "storage"].map(id => ({ id, identifiers: [["elecway", id]] }));
    const fields = ["ch2_out_w", "ch2_error_raw", "grid_v", "ch1_temp_c", "ch1_out_w"];
    if (totals) fields.push("energy_kwh", "power_w");
    const entities = fields.map((field, i) => ({
      platform: "elecway", device_id: id, unique_id: `${id}_${field}`,
      entity_id: `sensor.renamed_${i}`, hidden_by: i === 3 ? "user" : null,
      disabled_by: i === 4 ? "user" : null,
    }));
    entities.push({platform:"elecway", device_id:"storage", unique_id:"storage_battery_soc",
      translation_key:"battery_soc", entity_id:"sensor.battery"});
    const { views } = await strategy.generate({}, {
      callWS: ({ type }) => type === "config/device_registry/list" ? devices : entities,
    });
    assert.deepEqual(views.map(view => view.path), [id, "storage"]);
    assert.equal(views[0].icon, "elecway:microinverter");
    const view = JSON.stringify(views[0]);
    assert.equal(view.includes("elecway:solar"), totals);
    for (const i of [0, 1, 2]) assert.ok(view.includes(`sensor.renamed_${i}`));
    for (const i of [3, 4]) assert.ok(!view.includes(`sensor.renamed_${i}`));
    for (const i of [5, 6]) assert.equal(view.includes(`sensor.renamed_${i}`), totals);
    assert.doesNotMatch(view, /battery|switch\./);
  });
}
