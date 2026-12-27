import test from "node:test";
import assert from "node:assert/strict";
import {
  capitalPlan,
  levels,
  uses,
  products,
  recurring,
} from "../src/app/investor/model.ts";

test("Each example reconciles to its selected round size", () => {
  assert.equal(levels.length, 5);
  for (const [i, p] of levels.entries()) {
    assert.equal(p.spend.length, uses.length);
    assert.ok(p.spend.every((n) => Number.isInteger(n) && n >= 0));
    const { allocation, total } = capitalPlan(i);
    assert.equal(total, (i + 1) * 1_000_000);
    const previous = capitalPlan(i - 1).allocation;
    assert.deepEqual(
      allocation.map((n, k) => (n - previous[k]) / 1000),
      p.spend,
    );
  }
  assert.deepEqual(
    capitalPlan(4).allocation,
    [1850000, 1200000, 1200000, 750000],
  );
});

test("Annual subscription illustrations vary independently of the capital budget", () => {
  assert.equal(recurring([0, 0]), 0);
  assert.equal(recurring([1, 0]), 12000);
  assert.equal(recurring([0, 1]), 60000);
  assert.equal(recurring(products.map((p) => p.initial)), 300000);
  assert.equal(recurring(products.map((p) => p.max)), 1800000);
});
