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
  assert.deepEqual(
    levels.map((plan) => plan.millions),
    [3, 4, 5],
  );
  const marketing = uses.indexOf("Marketing & sales");
  const product = uses.indexOf("Product & security");
  for (const [i, p] of levels.entries()) {
    assert.equal(p.spend.length, uses.length);
    assert.ok(p.spend.every((n) => Number.isInteger(n) && n > 0));
    const { allocation, total } = capitalPlan(i);
    assert.equal(total, p.millions * 1_000_000);
    assert.equal(allocation[marketing], [750000, 1100000, 1550000][i]);
    assert.equal(allocation[product], [1500000, 1900000, 2200000][i]);
  }
});

test("Annual subscription illustrations vary independently of the capital budget", () => {
  assert.equal(recurring([0, 0]), 0);
  assert.equal(recurring([1, 0]), 12000);
  assert.equal(recurring([0, 1]), 60000);
  assert.equal(recurring(products.map((p) => p.initial)), 300000);
  assert.equal(recurring(products.map((p) => p.max)), 1800000);
});
