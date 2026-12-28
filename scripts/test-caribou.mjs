import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { reviewField, themeEvidence } from "../src/app/demo/_data/review.ts";
import history from "../src/app/demo/_data/caribou.json" with { type: "json" };
import lantern from "../src/app/validation/lantern.json" with { type: "json" };
import { ledger, sources, reconcile } from "../src/app/validation/replay.mjs";

// Use the same typed mine records as the tablet, including their evidence labels.
const json = registerHooks({
  resolve(path, context, next) {
    const resolved = next(path, context);
    if (path.endsWith(".json")) resolved.importAttributes = { type: "json" };
    return resolved;
  },
});
const { MINES, getMine } = await import("../src/app/demo/_data/mines.ts");
json.deregister();
const caribou = getMine("caribou");

test("The real Caribou pin remains one of twelve and has no modeled inventory", () => {
  assert.equal(MINES.length, 12);
  assert.equal(new Set(MINES.map((m) => m.id)).size, 12);
  assert.equal(caribou.name, "Caribou Mine");
  assert.equal(caribou.redig_potential_score, null);
  assert.equal(caribou.evidence.inventory, "Unverified");
  assert.equal(caribou.evidence.recovery, "Unverified");
  assert.doesNotMatch(
    caribou.recovery_method_used + caribou.modern_recovery_method,
    /stamp mill|selective leaching|selective flotation/i,
  );
  for (const field of [
    "tailings_volume_estimate",
    "estimated_remaining_grade_low",
    "estimated_remaining_grade_high",
  ]) {
    assert.equal(caribou[field], "Unverified", field);
  }
  assert.deepEqual(caribou.critical_minerals_bycatch ?? [], []);
  assert.deepEqual(caribou.federal_funding_eligible ?? [], []);
  assert.equal(caribou.for_sale, null);
  assert.equal(caribou.listing_price, null);
  assert.doesNotMatch(
    JSON.stringify(MINES),
    /lantern[ -]?peak|1\.6M tons|8–25 g\/t|22 oz\/ton Ag/i,
  );
});

test("The dated Caribou records do not establish today's inventory or rights", () => {
  const event = (year) => caribou.history_events.find((e) => e.year === year);
  assert.match(event(1948).text, /pitchblende/i);
  assert.equal(new URL(event(1948).url).hostname, "www.usgs.gov");
  assert.match(event(1953).text, /silver concentrate/i);
  assert.equal(new URL(event(1953).url).hostname, "spl.cde.state.co.us");
  assert.equal(event(1955).url, history.sources.srk);
  assert.match(event(1955).text, /clos/i);
  assert.match(caribou.close_reason, /cause.*unresolved/i);
  assert.equal(event(2011).url, history.sources.srk);
  assert.match(event(2011).text, /waste[ -]rock/i);
  assert.match(event(2011).text, /no tailings/i);
  assert.equal(themeEvidence(caribou, "ussbulletin"), "Historical");
  for (const theme of [
    "mrds",
    "blm",
    "marketplace",
    "newspapers",
    "sentinel",
    "superfund",
  ]) {
    assert.equal(themeEvidence(caribou, theme), "Unverified", theme);
  }
  const inventory = reviewField(caribou, "mrds");
  assert.match(inventory, /2011/);
  assert.match(inventory, /waste[ -]rock/i);
  assert.match(inventory, /unverified|unresolved|unknown|not verified/i);
  assert.doesNotMatch(
    inventory,
    /modeled grade|screening assumptions|unverified to unverified/i,
  );
});

test("The historical benchmark uses SRK's Cross assay counts, separate from later disclosures", () => {
  const { before, after } = history.assays;
  assert.deepEqual([before, after, after - before], [4600, 7486, 2886]);
  // Pin the reviewed documents offline. A different filing on the same host is not interchangeable.
  const { srk, a23, a24, dr24, drJuly, community } = history.sources;
  const edgar = "https://www.sec.gov/Archives/edgar/data/";
  assert.equal(srk, edgar + "1044650/000094935311000348/exh99-3_report.htm");
  assert.equal(
    a23,
    edgar + "773717/000121390023077694/ea185440-8k_american.htm",
  );
  assert.equal(
    a24,
    edgar + "773717/000121390024049465/ea0207319-8k_american.htm",
  );
  for (const [url, document] of [
    [dr24, "1434866"],
    [drJuly, "1454274"],
  ]) {
    const inspection = new URL(url);
    assert.equal(inspection.origin, "https://dnrweblink.state.co.us");
    assert.ok(inspection.pathname.includes("/edoc/" + document + "/"));
  }
  assert.equal(new URL(community).hostname, "www.crosscariboupromise.com");
});

test("Only the fictional Lantern Peak exercise carries the former example inputs", () => {
  assert.equal(lantern.name, "Lantern Peak Mine");
  assert.equal(lantern.tons, 1_600_000);
  assert.deepEqual(lantern.silver, [6, 22]);
  assert.deepEqual(lantern.leadZinc, [2, 5]);
  assert.deepEqual(lantern.germanium, [8, 25]);
  assert.equal(lantern.score, 84);
  for (const key of ["lat", "lng", "lon", "coordinates", "town"]) {
    assert.equal(Object.hasOwn(lantern, key), false, key);
  }
  assert.doesNotMatch(
    JSON.stringify(history),
    /lantern[ -]?peak|1,?600,?000|1\.6M tons|8–25 g\/t|22 oz\/ton Ag/i,
  );
});

test("Replay flags exactly two omissions and preserves the conflicting channel values for review", () => {
  const original = structuredClone({ ledger, sources });
  const rows = reconcile(ledger, sources);
  assert.deepEqual(
    rows.map(({ id, value, status }) => [id, value, status]),
    [
      ["D-01", 12, "match"],
      ["D-02", 17, "match"],
      ["I-04", 19, "missing"],
      ["C-03", 32, "conflict"],
      ["C-05", 14, "missing"],
      ["D-02", 17, "duplicate"],
    ],
  );
  assert.equal(ledger.find((row) => row.id === "C-03").value, 23);
  assert.deepEqual(
    rows.map(({ kind }) => kind),
    sources.map(({ kind }) => kind),
  );
  assert.deepEqual(reconcile(ledger, sources), rows);
  assert.deepEqual({ ledger, sources }, original);
});

test("Conflicting copies outrank matches, duplicates and gaps regardless of order", () => {
  const competing = [12, 12, 9].map((value) => ({
    id: "A",
    value,
    kind: "Log",
  }));
  for (const book of [[], [{ id: "A", value: 12 }]]) {
    for (const entries of [competing, competing.toReversed()]) {
      assert.deepEqual(
        reconcile(book, entries).map((row) => row.status),
        ["conflict", "conflict", "conflict"],
      );
    }
  }
});

test("An omitted sample counts once even if two copies agree and another sample has the same value", () => {
  const book = [{ id: "A", value: 0 }];
  const copies = ["B", "A", "B"].map((id) => ({ id, value: 0, kind: "Log" }));
  assert.deepEqual(
    reconcile(book, copies).map((row) => row.status),
    ["missing", "match", "duplicate"],
  );
  assert.deepEqual(reconcile(book, []), []);
});
