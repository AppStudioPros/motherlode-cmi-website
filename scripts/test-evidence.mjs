import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { mineAnswer } from "../src/lib/aci/mines.mjs";

const data = (id) =>
  JSON.parse(
    readFileSync(
      new URL("../src/app/demo/_data/" + id + ".json", import.meta.url),
    ),
  );
const mines = data("mines-seed");
const lamartine = data("lamartine-review");
const unsupported =
  /1907|cave-in|killed two|ore body remains|strong gold-bearing|confirmed Sentinel|active claimant|open BLM|\$22,000|listed for sale|open claim opportunities/i;

test("The tablet and ACI use only dated events, and unknown rights stay unknown", () => {
  for (const m of mines) {
    const ask = (q) => mineAnswer(q, m, mines, lamartine)?.reply;
    assert.equal(m.for_sale, null, m.name);
    assert.equal(m.listing_price, null);
    assert.doesNotMatch(JSON.stringify(m), unsupported);
    assert.match(
      ask("Is the property for sale?"),
      /does not verify|unverified/,
    );
    assert.match(
      ask("Is this pin exact?"),
      /approximate|regional grid reference/i,
    );
    assert.match(
      ask("Why did this mine close?"),
      /unresolved|do not establish|no verified|doesn’t establish/i,
    );
    for (const e of m.history_events ?? []) {
      assert.ok(e.source && /^https:\/\//.test(e.url));
      assert.ok(ask("What is the history?").includes(e.text));
    }
  }
  const alps = mines.find((m) => m.id === "alpsmine");
  assert.match(
    mineAnswer("What about the 1907 cave-in?", alps, mines, lamartine).reply,
    /no verified/,
  );
  const key = mineAnswer(
    "What do the evidence labels mean?",
    alps,
    mines,
    lamartine,
  ).reply;
  for (const name of ["Verified", "Historical", "Modeled", "Unverified"])
    assert.ok(key.includes(name));
});

const path = "../.next/server/app/api/scan/route.js";
test(
  "Streamed briefings classify each layer, including empty listings and unsupported histories",
  {
    skip: !existsSync(new URL(path, import.meta.url)),
  },
  async (t) => {
    const prior = process.env.ANTHROPIC_API_KEY;
    delete process.env.ANTHROPIC_API_KEY;
    t.after(() => {
      if (prior !== undefined) process.env.ANTHROPIC_API_KEY = prior;
    });
    const { POST } = createRequire(import.meta.url)(path).routeModule.userland;
    const scan = (mine_id, layers) =>
      POST(
        new Request("http://localhost/api/scan", {
          method: "POST",
          body: JSON.stringify({ mine_id, layers }),
        }),
      );
    const themes = [
      "mrds",
      "blm",
      "ussbulletin",
      "sentinel",
      "statesurvey",
      "marketplace",
      "newspapers",
      "superfund",
    ];
    for (const m of mines) {
      const result = await scan(m.id, themes);
      assert.equal(result.status, 200);
      const raw = await result.text();
      assert.doesNotMatch(raw, unsupported);
      const events = raw
        .split("\n")
        .filter((l) => l.startsWith("data: "))
        .map((l) => JSON.parse(l.slice(6)));
      const layers = events.filter((e) => e.type === "layer_done");
      assert.equal(layers.length, themes.length);
      const byId = Object.fromEntries(layers.map((e) => [e.layer, e.evidence]));
      for (const name of [
        "marketplace",
        "sentinel",
        "blm",
        "superfund",
        "newspapers",
      ])
        assert.equal(byId[name], "Unverified");
      assert.equal(
        byId.ussbulletin,
        m.history_events?.length || m.id === lamartine.id
          ? "Historical"
          : "Unverified",
      );
      assert.equal(
        byId.mrds,
        m.id === lamartine.id || m.id === "caribou" ? "Unverified" : "Modeled",
      );
      assert.equal(events.at(-1).type, "done");
      assert.equal(
        events.find((e) => e.block === "for_sale").evidence,
        "Unverified",
      );
    }
    assert.equal((await scan("constructor", themes)).status, 404);
    assert.equal((await scan("caribou", ["made-up"])).status, 400);
  },
);
