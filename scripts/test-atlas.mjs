import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { readAtlasState, writeAtlasState, overview } from "../src/components/atlas/viewState.ts";
import { factsFor, groupsFor, sourcesFor, selectEvidence } from "../src/components/atlas/evidence.ts";

// Next imports JSON as data without Node's explicit JSON module attribute.
const json = registerHooks({
  resolve(path, context, next) {
    const resolved = next(path, context);
    if (path.endsWith(".json")) resolved.importAttributes = { type: "json" };
    return resolved;
  },
});
const { MINES, getMine } = await import("../src/app/demo/_data/mines.ts");
json.deregister();

const config = { kind: "mine", bands: [{ name: "High" }] };
const read = (params) => readAtlasState(new URLSearchParams(params), MINES, config);

test("Atlas restores the selected pin, 2D or 3D detail and filter across reload", () => {
  const params = new URLSearchParams("pin=caribou&view=3d&tilt=1&band=High&from=demo");
  for (const tilted of [false, true, false]) {
    const state = { ...overview, id: "caribou", focus: true, band: "High", tilted };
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
  assert.deepEqual(read("pin=caribou&view=2d&tilt=1"), { ...overview, id: "caribou", focus: true });
  assert.deepEqual(read("pin=caribou&view=unknown&band=unknown"), { ...overview, id: "caribou" });
  assert.deepEqual(read("pin=missing&view=2d"), overview);
  assert.deepEqual(read("view=3d"), overview);
});

test("The active reading follows the selected evidence instead of the first mineral", () => {
  const groups = groupsFor(getMine("caribou"));
  const firstMetric = { group: "workings", item: "tailings" };
  const reading = (g, i) => selectEvidence(groups, g, i, firstMetric).item;
  assert.equal(reading("", "").label, "Tailings estimate");
  assert.equal(reading("minerals", "").label, "Germanium");
  assert.equal(reading("minerals", "bycatch-1").label, "Indium");
  assert.equal(reading("geology", "").label, "Host geology");
  assert.equal(reading("geology", "location").label, "Site position");
  assert.equal(reading("site", "score").kind, "Modeled");
  assert.equal(selectEvidence([], "", "").item, undefined);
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
    const documented = Boolean(mine.history_events?.length);
    assert.equal(items["operating-period"].kind, documented ? "Historical" : "Unverified");
    assert.equal(factsFor(mine)[0][2], documented ? "Verified" : "Unverified");
    assert.equal(items.closure.kind, "Unverified");
    assert.equal(items.production.kind, mine.id === "caribou" ? "Historical" : "Unverified");
    for (const event of mine.history_events || []) {
      assert.ok(sources.some(s => s.href === event.url));
      assert.ok(factsFor(mine)[0][1].includes(String(event.year)));
    }
    for (const id of ["score", "tailings", "grade-low", "grade-high", "formation", "commodity", "historic-method"]) {
      assert.equal(items[id].kind, "Modeled", mine.id + " / " + id);
    }
  }
});
