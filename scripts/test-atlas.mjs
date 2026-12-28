import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readAtlasState, writeAtlasState, overview } from "../src/components/atlas/viewState.ts";
import { factsFor, groupsFor, sourcesFor, selectEvidence } from "../src/components/atlas/evidence.ts";

// Resolve Next's TS imports and JSON attributes for the same records the UI uses.
const json = registerHooks({
  resolve(path, context, next) {
    if (path.startsWith("@/"))
      path = new URL("../src/" + path.slice(2) + ".ts", import.meta.url).href;
    if (path === "./product" || path === "./evidence") path += ".ts";
    const resolved = next(path, context);
    if (path.endsWith(".json")) resolved.importAttributes = { type: "json" };
    return resolved;
  },
});
const { MINES, getMine } = await import("../src/app/demo/_data/mines.ts");
const { config, sites } = await import("../src/components/atlas/product.ts");
const { journeyFor } = await import("../src/components/atlas/journey.ts");
const { POST: scan } = await import("../src/app/api/scan/route.ts");
json.deregister();

const read = (params) => readAtlasState(new URLSearchParams(params), sites, config);

test("Atlas restores the selected pin, 2D or 3D detail and filter across reload", () => {
  const params = new URLSearchParams("pin=caribou&view=3d&tilt=1&band=High&from=demo");
  for (const tilted of [false, true, false]) {
    const state = { ...overview, id: "caribou", focus: true, band: "Unscored", tilted };
    writeAtlasState(params, state);
    assert.equal(params.get("view"), tilted ? "3d" : "2d");
    assert.equal(params.get("from"), "demo");
    assert.equal(params.has("tilt"), false);
    assert.deepEqual(read(params), state);
  }
  writeAtlasState(params, { ...overview, id: "caribou" });
  assert.equal(params.has("view"), false);
  assert.deepEqual(read(params), { ...overview, id: "caribou" });
});

test("Existing shared links and invalid map states resolve safely", () => {
  assert.deepEqual(read("pin=caribou&view=3d"), { ...overview, id: "caribou", focus: true, tilted: true });
  assert.deepEqual(read("pin=caribou&view=3d&band=High"), read("pin=caribou&view=3d"));
  assert.deepEqual(read("pin=caribou&view=2d&tilt=1"), { ...overview, id: "caribou", focus: true });
  assert.deepEqual(read("pin=caribou&view=unknown&band=unknown"), { ...overview, id: "caribou" });
  assert.deepEqual(read("pin=missing&view=2d"), overview);
  assert.deepEqual(read("view=3d"), overview);
});

test("The active reading follows the selected evidence instead of the first mineral", () => {
  const groups = groupsFor(getMine("cardinal"));
  const firstMetric = { group: "workings", item: "tailings" };
  const reading = (g, i) => selectEvidence(groups, g, i, firstMetric).item;
  assert.equal(reading("", "").label, "Tailings estimate");
  assert.equal(reading("minerals", "").label, "Lithium");
  assert.equal(reading("minerals", "bycatch-1").label, "Tungsten");
  assert.equal(reading("geology", "").label, "Host geology");
  assert.equal(reading("geology", "location").label, "Site position");
  assert.equal(reading("site", "score").kind, "Modeled");
  assert.equal(selectEvidence([], "", "").item, undefined);
});

test("Caribou reviews dated evidence and unresolved inventory without a modeled score", () => {
  const mine = getMine("caribou");
  const site = sites.find(s => s.id === mine.id);
  const journey = journeyFor(mine.id);
  const groups = groupsFor(mine);
  assert.equal(site.score, null);
  assert.equal(site.band, "Unscored");
  assert.equal(journey.kind, "Historical");
  assert.equal(journey.context, mine.inventory_note);
  const records = groups.find(g => g.id === "history").items;
  assert.equal(records.length, mine.history_events.length);
  for (const [index, event] of mine.history_events.entries()) {
    const item = records[index];
    assert.equal(item.kind, "Historical");
    assert.equal(item.detail, event.text);
    assert.equal(item.source.href, event.url);
    assert.ok(site.sources.some(s => s.href === event.url && s.label.includes(event.source)));
    assert.ok(site.facts[0][1].includes(String(event.year)));
  }
  for (const metric of journey.metrics) {
    const { group, item } = selectEvidence(groups, metric.group, metric.item);
    assert.equal(group.id, metric.group);
    assert.equal(item.id, metric.item);
    assert.equal(item.source ? String(item.source.year) : item.value, metric.value);
  }
  assert.deepEqual(journey.metrics.map(m => m.value), ["2011", "1955", "Unverified"]);
  assert.ok(groups.every(g => g.items.every(i => i.kind !== "Modeled" && i.score === undefined)));
  assert.doesNotMatch(JSON.stringify({ site, journey, groups }), /1\.6M|Germanium|Indium|84\s*\/\s*100|null\s*\/\s*100/i);
});

test("Even with generation enabled, full and partial Caribou briefings stay on record", async t => {
  const key = process.env.ANTHROPIC_API_KEY;
  t.after(() => {
    if (key === undefined) delete process.env.ANTHROPIC_API_KEY;
    else process.env.ANTHROPIC_API_KEY = key;
  });
  process.env.ANTHROPIC_API_KEY = "test-no-network";
  const network = t.mock.method(globalThis, "fetch", async () => { throw Error("Unexpected request"); });
  const all = ["mrds", "blm", "ussbulletin", "sentinel", "statesurvey", "marketplace", "newspapers", "superfund"];
  for (const layers of [all, ["mrds"], ["ussbulletin"], ["blm"]]) {
    const response = await scan(new Request("http://localhost/api/scan", {
      method: "POST", body: JSON.stringify({ mine_id: "caribou", layers }),
    }));
    assert.equal(response.status, 200);
    const raw = await response.text();
    assert.doesNotMatch(raw, /modeled|illustrative|1\.6M|Germanium|Indium|84\s*\/\s*100|null\s*\/\s*100/i);
    const events = raw.split("\n").filter(l => l.startsWith("data: ")).map(l => JSON.parse(l.slice(6)));
    assert.equal(events.at(-1).type, "done");
    const summary = events.find(e => e.block === "opportunity");
    assert.equal(summary.evidence, "Unverified");
    assert.equal(summary.body, getMine("caribou").inventory_note);
    assert.equal(events.find(e => e.block === "roi").evidence, "Unverified");
  }
  assert.equal(network.mock.callCount(), 0);
});

test("Every mine separates cited records from assumptions, pin accuracy and availability", () => {
  for (const mine of MINES) {
    const groups = groupsFor(mine);
    const items = Object.fromEntries(groups.flatMap(g => g.items.map(i => [i.id, i])));
    const sources = sourcesFor(mine);
    assert.equal(new Set(sources.map(s => s.href)).size, sources.length);
    assert.ok(sources.every(s => s.href.startsWith("https://")));
    assert.equal(items.ownership.kind, "Unverified");
    assert.equal(items.location.kind, "Unverified");
    assert.equal(items.location.detail, mine.location_basis);
    assert.deepEqual(groupsFor({ ...mine, owner_type: "test", claim_status: "test", for_sale: true, listing_price: "$123" }), groups);
    if (mine.historical_review) {
      assert.equal(items.region.kind, "Historical");
      assert.equal(items.processing.kind, "Verified");
      assert.equal(items.status.kind, "Unverified");
      assert.ok(sources.some(s => s.href === mine.historical_review.sourceURL));
      assert.ok(sources.some(s => s.href === mine.historical_review.mapSourceURL));
      continue;
    }
    if (mine.id === "caribou") {
      assert.equal(items.closure.kind, "Unverified");
      assert.equal(items.status.kind, "Unverified");
      assert.equal(items.status.detail, mine.inventory_note);
      continue;
    }
    const documented = Boolean(mine.history_events?.length);
    assert.equal(items["operating-period"].kind, documented ? "Historical" : "Unverified");
    assert.equal(factsFor(mine)[0][2], documented ? "Verified" : "Unverified");
    assert.equal(items.closure.kind, "Unverified");
    assert.equal(items.production.kind, "Unverified");
    for (const event of mine.history_events || []) {
      assert.ok(sources.some(s => s.href === event.url));
      assert.ok(factsFor(mine)[0][1].includes(String(event.year)));
    }
    for (const id of ["score", "tailings", "grade-low", "grade-high", "formation", "commodity", "historic-method"]) {
      assert.equal(items[id].kind, "Modeled", mine.id + " / " + id);
    }
  }
});
