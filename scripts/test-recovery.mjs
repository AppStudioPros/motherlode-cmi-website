import test from "node:test";
import assert from "node:assert/strict";
import { processingScreen } from "../src/components/recovery-math.mjs";

const example = { grade: 0.4, recovery: 75, price: 10000, cost: 24 };
test("4 kg of copper at 75% recovery gives 3 kg at $10/kg", () => {
  assert.deepEqual(processingScreen(example), {
    atFullRecovery: 40,
    recoveredValue: 30,
    difference: 6,
    requiredRecovery: 60,
  });
});
test("The threshold, shortfall and full recovery cases stay distinct", () => {
  const at = (recovery, cost = 24) =>
    processingScreen({ ...example, recovery, cost });
  assert.equal(at(60).difference, 0);
  assert.equal(at(0).difference, -24);
  assert.equal(at(50).difference, -4);
  assert.equal(at(100, 40).requiredRecovery, 100);
  assert.equal(at(100, 41).requiredRecovery, null);
  assert.equal(at(100, 41).difference, -1);
  assert.equal(at(80, 0).requiredRecovery, 0);
});
test("Reject inputs outside the physical range", () => {
  for (const bad of [
    { grade: 0 },
    { cost: -1 },
    { price: 0 },
    { recovery: 101 },
    { grade: NaN },
  ]) {
    assert.throws(() => processingScreen({ ...example, ...bad }), RangeError);
  }
});
