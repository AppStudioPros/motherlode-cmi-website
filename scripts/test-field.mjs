import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { sampleAt, sampleIndex, samples } from "../public/atlas/field-depth-model.js";
import { luckyFriday } from "../public/atlas/mine-monitoring-records.js";
import { stressDiagram } from "../public/atlas/mine-stress.js";

test("UU-2 taps and ID links agree with the reported interval and concentration", () => {
  const panel = readFileSync(new URL("../public/atlas/field-depth.html", import.meta.url), "utf8");
  for (const [id, from, to, copper] of [["UU-2A", 0, 2, 92.1], ["UU-2B", 2, 6, 712], ["UU-2C", 6, 8, 283]]) {
    const expected = sampleIndex(id);
    assert.deepEqual(samples[expected], { id, from, to, copper });
    const row = panel.split(`id="record-${expected}"`)[1].split("</button>")[0];
    assert.ok(row.includes(id) && row.includes(`${from}–${to} ft`) && row.includes(`${copper} mg/kg`));
    for (const feet of [from, from + 0.001, from + 0.2, (from + to) / 2, to - 0.2, to - 0.001]) {
      assert.equal(sampleAt(feet / 8), expected, `${feet} ft`);
    }
  }
  assert.equal(sampleAt(1), 2);
  for (const point of [-0.001, 1.001, NaN]) assert.equal(sampleAt(point), -1);
  for (const id of ["UU-2D", "UU-2B&mode=surface", null, undefined]) assert.equal(sampleIndex(id), -1);
});

test("RI 9560 printed p. 17, Table 8A and 8D, plus temperature on p. 10", () => {
  const [a, d] = luckyFriday.levels;
  const axes = level => level.axes.map(axis => [axis.magnitude, axis.bearing, axis.plunge]);
  assert.deepEqual([a.table, a.level, a.verticalMPa, a.rockTempC], ["A", "4250 level", 45, null]);
  assert.deepEqual(axes(a), [[91, 360-40, 13], [55, 180+41, 33], [37, 180-68, 54]]);
  assert.deepEqual([d.table, d.level, d.verticalMPa, d.rockTempC], ["D", "5300 level", 90, 44]);
  assert.deepEqual(axes(d), [[135, 180+80, 34], [73, 360-4, 9], [69, 180-81, 54]]);
});

test("both ends of every stress axis, strokes and markers fit at every rotation", () => {
  for (const level of luckyFriday.levels) {
    for (let angle = 0; angle <= 360; angle++) {
      const svg = stressDiagram(level, angle);
      const [left, top, width, height] = svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
      const axes = [...svg.matchAll(/<g stroke="[^"]+" stroke-width="([^"]+)">\s*<path d="M([^,]+),([^L]+)L([^,]+),([^"]+)"\/>\s*<circle cx="([^"]+)" cy="([^"]+)" r="([^"]+)"/g)];
      assert.equal(axes.length, 3);
      for (const match of axes) {
        const [stroke, x0, y0, x1, y1, cx, cy, r] = match.slice(1).map(Number);
        assert.deepEqual([cx, cy], [x1, y1]);
        for (const [x, y, margin] of [[x0, y0, stroke / 2], [x1, y1, r + stroke / 2]]) {
          assert.ok(x >= left + margin && x <= left + width - margin &&
                    y >= top + margin && y <= top + height - margin, `${level.level}, ${angle}°`);
        }
      }
    }
  }
});
