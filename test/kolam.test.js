import test from 'node:test';
import assert from 'node:assert/strict';
import * as K from '../src/kolam.js';

const rand = K.rng(20261224);
/** Random connected-or-not dot sets with random gaps. */
function randomKolam(max = 6) {
  const w = 1 + Math.floor(rand() * max), h = 1 + Math.floor(rand() * max);
  const dots = K.layout('square', w, h).filter(() => rand() < 0.9);
  if (!dots.length) dots.push('0,0');
  const k = K.make(dots);
  const p = rand();
  for (const g of K.gaps(k)) if (rand() < p) k.open.add(g);
  return k;
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);

test('every corner of every dot is drawn exactly once', () => {
  for (let i = 0; i < 500; i++) {
    const k = randomKolam();
    const s = K.trace(k).flat().map((p) => `${p.x},${p.y},${p.c}`);
    assert.equal(s.length, 4 * k.dots.size);
    assert.equal(new Set(s).size, s.length);
  }
});

test('a full m by n rectangle has gcd(m, n) lines', () => {
  for (let m = 1; m <= 9; m++) for (let n = 1; n <= 9; n++) assert.equal(K.trace(K.make(K.layout('square', m, n))).length, gcd(m, n), `${m}x${n}`);
});

test('lines walked = nullity of the Laplacian mod 2, on 3000 random kolams', () => {
  for (let i = 0; i < 3000; i++) { const k = randomKolam(); assert.equal(K.trace(k).length, K.linesByAlgebra(k), K.encode(k)); }
});

test('one line if and only if the number of spanning trees is odd', () => {
  let one = 0, many = 0;
  for (let i = 0; i < 3000; i++) {
    const k = randomKolam();
    const single = K.trace(k).length === 1;
    single ? one++ : many++;
    assert.equal(single, (K.spanningTrees(k) & 1n) === 1n, K.encode(k));
  }
  assert.ok(one > 200 && many > 200, `both cases exercised: ${one}, ${many}`);
});

test('spanning tree counts match known values for grids', () => {
  const t = (n) => K.spanningTrees(K.make(K.layout('square', n)));
  assert.deepEqual([2, 3, 4, 5].map(t), [4n, 192n, 100352n, 557568000n]); // OEIS A007341
});

test('unify needs exactly lines - 1 flips when the dots are one island', () => {
  for (let i = 0; i < 800; i++) {
    const w = 2 + Math.floor(rand() * 5), h = 2 + Math.floor(rand() * 5);
    const k = K.make(K.layout('square', w, h));
    for (const g of K.gaps(k)) if (rand() < 0.4) k.open.add(g);
    const before = K.trace(k).length;
    const { kolam, flips } = K.unify(k, rand);
    assert.equal(K.trace(kolam).length, 1);
    assert.equal(flips.length, before - 1);
  }
});

test('no single flip ever changes the line count by more than one', () => {
  for (let i = 0; i < 300; i++) {
    const k = randomKolam(5), c = K.trace(k).length;
    for (const g of K.gaps(k)) assert.ok(Math.abs(K.trace(K.flip(K.clone(k), g)).length - c) <= 1);
  }
});

test('brute force agrees: 3x3 needs two flips, one is never enough', () => {
  const k = K.make(K.layout('square', 3)), G = K.gaps(k);
  assert.ok(G.every((g) => K.trace(K.flip(K.clone(k), g)).length > 1));
  assert.ok(G.some((g) => G.some((h) => h !== g && K.trace(K.flip(K.flip(K.clone(k), g), h)).length === 1)));
});

test('encode and decode round-trip', () => {
  for (let i = 0; i < 500; i++) {
    const k = randomKolam(), back = K.decode(K.encode(k));
    assert.equal(K.encode(back), K.encode(k));
    assert.equal(K.trace(back).length, K.trace(k).length);
  }
  for (const bad of ['', 'x', '99x99-0', '3x3-', '3x3-!!', '0x3-1']) assert.equal(K.decode(bad), null);
});

test('composed kolams are single lines and keep their symmetry', () => {
  const found = {};
  for (const sym of ['none', 'turn2', 'turn4', 'mirror']) for (const kind of ['square', 'diamond']) for (const n of [3, 4, 5, 6, 7, 8, 9]) {
    const k = K.compose(K.layout(kind, n), sym, rand);
    found[`${sym} ${kind} ${n}`] = !!k;
    if (!k) continue;
    assert.equal(K.trace(k).length, 1);
    for (const g of k.open) for (const q of K.orbit(g, k.dots, sym)) assert.ok(k.open.has(q));
  }
  console.log('no composition found for:', Object.entries(found).filter(([, v]) => !v).map(([n]) => n).join('; ') || 'nothing');
});

test('a layout without a symmetry refuses to compose with it', () => {
  assert.equal(K.compose(K.layout('square', 3, 2), 'turn4', K.rng(1)), null);
});
