// Run with Node 24, or Node 22.18+ with native TypeScript support.
import test from "node:test";
import assert from "node:assert/strict";
import {
  assayShared,
  caseKey,
  gates,
  lotStatus,
  persistCase,
  plans,
  readCase,
  startCase,
} from "../src/components/market/case.ts";

const lab = { ...startCase, step: 3, checks: gates.map(() => true) };
const released = { ...lab, step: 4, decision: "pilot" };

test("Only a shared pilot result appears in the buyer preview", () => {
  for (const plan of [0, 1]) {
    const stages = [
      startCase,
      { ...startCase, step: 1 },
      { ...startCase, step: 2 },
      lab,
      { ...released, decision: "hold" },
      released,
    ].map((s) => ({ ...s, plan }));
    assert.deepEqual(stages.map(lotStatus), [
      "Review needed",
      "Review needed",
      "Sample pending",
      "Lab review",
      "On hold",
      "Pilot requested",
    ]);
    assert.deepEqual(stages.map(assayShared), [
      false,
      false,
      false,
      false,
      false,
      true,
    ]);
  }
});

test("An incomplete dispatch or missing decision fails closed", () => {
  for (const checks of [
    [],
    [true],
    ...gates.map((_, i) => gates.map((_, j) => i !== j)),
  ]) {
    assert.equal(assayShared({ ...released, checks }), false);
  }
  assert.equal(assayShared({ ...released, decision: "" }), false);
  assert.equal(assayShared({ ...released, step: 3 }), false);
});

test("Reconcile each plan's own budget and expected date", () => {
  assert.deepEqual(
    plans.map((p) => [
      p.crew,
      p.actualCost - p.cost,
      p.actualDays - p.labDay,
      5 - p.actualDays,
    ]),
    [
      ["Cedar", 60, 1, 0],
      ["Aspen", -120, 0, 2],
    ],
  );
});

test("Reload restores a valid review and drops invalid state", (t) => {
  const descriptor = Object.getOwnPropertyDescriptor(
    globalThis,
    "sessionStorage",
  );
  t.after(() => {
    if (descriptor)
      Object.defineProperty(globalThis, "sessionStorage", descriptor);
    else delete globalThis.sessionStorage;
  });
  const session = new Map();
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    value: {
      getItem: (key) => session.get(key),
      setItem: (key, value) => session.set(key, value),
    },
  });
  assert.equal(readCase(), startCase);
  const completed = {
    ...released,
    reviewSaved: true,
    learning: "Revise the plan",
    revision: "Allow one extra day.",
  };
  assert.equal(persistCase(completed), true);
  assert.deepEqual(readCase(), completed);
  for (const plan of [0, 1]) {
    for (const decision of ["", "hold", "pilot"]) {
      const draft = {
        ...lab,
        plan,
        decision,
        reason: "Other",
        why: "Supervisor note",
        labReason: "Reviewer note",
        sent: ["Simulated follow-up"],
      };
      assert.equal(persistCase(draft), true);
      assert.deepEqual(readCase(), draft);
      assert.equal(assayShared(readCase()), false);
      assert.equal(lotStatus(readCase()), "Lab review");
      if (decision) {
        const final = { ...draft, step: 4 };
        assert.equal(persistCase(final), true);
        assert.deepEqual(readCase(), final);
        assert.equal(assayShared(readCase()), decision === "pilot");
      }
    }
  }
  assert.equal(persistCase(startCase), true);
  assert.deepEqual(readCase(), startCase);
  for (const invalid of [
    { ...lab, checks: [] },
    { ...lab, reviewSaved: true },
    { ...released, decision: "" },
    { ...released, plan: 7 },
    ...[0, 1, 2].map((step) => ({ ...lab, step, decision: "pilot" })),
    { ...lab, decision: "unknown" },
    { ...lab, decision: "pilot", checks: [true, false, true] },
    { ...released, checks: [true, true, "true"] },
    { ...released, decision: "unknown" },
  ]) {
    session.set(caseKey, JSON.stringify(invalid));
    assert.equal(readCase(), startCase);
  }
  session.set(caseKey, "{");
  assert.equal(readCase(), startCase);
  Object.defineProperty(globalThis, "sessionStorage", {
    configurable: true,
    get() {
      throw Error("Blocked");
    },
  });
  assert.equal(persistCase(completed), false);
  assert.equal(readCase(), startCase);
});
