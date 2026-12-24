import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../src/kolam.js';
import { strokeCurve, toDXF, toSVG } from '../src/shape.js';
import { tamilDate } from '../src/tamil.js';

test('the drawn line is closed and has no corners: position and direction are continuous', () => {
  const rand = K.rng(7);
  for (let i = 0; i < 200; i++) {
    const k = K.make(K.layout('square', 5, 4).filter(() => rand() < 0.9));
    if (!k.dots.size) continue;
    for (const g of K.gaps(k)) if (rand() < 0.4) k.open.add(g);
    for (const line of K.trace(k)) line.forEach((s, j) => {
      const a = strokeCurve(k, s), b = strokeCurve(k, line[(j + 1) % line.length]);
      assert.ok(Math.hypot(a[3][0] - b[0][0], a[3][1] - b[0][1]) < 1e-9);
      const u = [a[3][0] - a[2][0], a[3][1] - a[2][1]], v = [b[1][0] - b[0][0], b[1][1] - b[0][1]];
      assert.ok((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)) > 0.9999);
    });
  }
});
test('no rotationally symmetric single line on even squares, by exhausting 4x4 half-turn patterns', () => {
  const dots = K.layout('square', 4), all = K.gaps(K.make(dots)), set = new Set(dots), seen = new Set(), orbits = [];
  for (const g of all) if (!seen.has(g)) { const o = K.orbit(g, set, 'turn2'); o.forEach((q) => seen.add(q)); orbits.push(o); }
  assert.equal(orbits.length, 12);
  for (let m = 0; m < 1 << 12; m++) assert.notEqual(K.trace(K.make(dots, orbits.filter((_, i) => m >> i & 1).flat())).length, 1);
});
test('files carry one path per line', () => {
  const k = K.make(K.layout('square', 4));
  assert.equal(toDXF(k).match(/POLYLINE/g).length, 4);
  assert.equal(toSVG(k, ['#000']).match(/<path/g).length, 4);
});
test('Tamil dates against published ones', () => {
  const is = (y, m, d, en, day) => { const t = tamilDate(y, m, d); assert.equal(`${t.en} ${t.day}`, `${en} ${day}`, `${y}-${m}-${d}`); };
  is(2024, 4, 14, 'Chithirai', 1); is(2025, 4, 14, 'Chithirai', 1); is(2026, 4, 14, 'Chithirai', 1);
  is(2024, 1, 15, 'Thai', 1); is(2025, 1, 14, 'Thai', 1); is(2027, 1, 15, 'Thai', 1);
  // Day 1 implied by published festival days (Drik Panchang, Ishvaram).
  is(2025, 8, 2, 'Aadi', 18); is(2026, 8, 3, 'Aadi', 18); is(2026, 1, 14, 'Thai', 1); is(2026, 1, 1, 'Margazhi', 17); is(2026, 7, 1, 'Aani', 17); is(2026, 12, 1, 'Karthigai', 15);
  is(2025, 12, 16, 'Margazhi', 1); is(2026, 12, 16, 'Margazhi', 1); is(2026, 12, 25, 'Margazhi', 10);
});
