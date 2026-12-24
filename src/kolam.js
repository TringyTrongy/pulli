// The mathematics of a sikku kolam, with no drawing code in it.
//
// Dots sit on an integer grid. Two neighbouring dots are either "crossed" (the
// line crosses itself midway between them) or "open" (a gap keeps the two sides
// apart). Crossed pairs are the edges of a graph G on the dots, and the kolam is
// the medial graph of G. Every fact below follows from that.

export const DIRS = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // N E S W, y grows downward
export const key = (x, y) => `${x},${y}`;
export const parse = (k) => k.split(',').map(Number);

/** Name of the gap between a dot and its neighbour in direction d. Same from both sides. */
export function gapKey(x, y, d) {
  if (d === 0) return `${x},${y - 1},v`;
  if (d === 1) return `${x},${y},h`;
  if (d === 2) return `${x},${y},v`;
  return `${x - 1},${y},h`;
}
export function gapEnds(g) {
  const [x, y, o] = g.split(',');
  const a = [+x, +y];
  return o === 'h' ? [a, [a[0] + 1, a[1]]] : [a, [a[0], a[1] + 1]];
}

/** kolam = { dots: Set<"x,y">, open: Set<gap> } */
export const make = (dots, open = []) => ({ dots: new Set(dots), open: new Set(open) });
export const clone = (k) => make(k.dots, k.open);

export function gaps(k) {
  const out = [];
  for (const s of k.dots) {
    const [x, y] = parse(s);
    if (k.dots.has(key(x + 1, y))) out.push(`${x},${y},h`);
    if (k.dots.has(key(x, y + 1))) out.push(`${x},${y},v`);
  }
  return out;
}
export function crossed(k, x, y, d) {
  const [dx, dy] = DIRS[d];
  return k.dots.has(key(x + dx, y + dy)) && !k.open.has(gapKey(x, y, d));
}

/**
 * Walk the line. Every dot has four sides and the line rounds each of its four
 * corners once, so a kolam of n dots is exactly 4n corner strokes. A stroke is
 * (dot, corner): corner c joins side c to side c+1, clockwise. Travelling
 * clockwise round a dot, a crossing carries you to the neighbour, where you
 * travel anticlockwise; an open side keeps you on the same dot.
 * Returns one array of strokes per closed line: { x, y, c, cw }.
 */
export function trace(k) {
  const seen = new Set();
  const lines = [];
  for (const s of k.dots) {
    const [sx, sy] = parse(s);
    for (let sc = 0; sc < 4; sc++) {
      if (seen.has(`${s},${sc}`)) continue;
      const line = [];
      let x = sx, y = sy, c = sc, cw = true;
      for (;;) {
        const id = `${x},${y},${c}`;
        if (seen.has(id)) break;
        seen.add(id);
        line.push({ x, y, c, cw });
        const side = cw ? (c + 1) % 4 : c;
        if (crossed(k, x, y, side)) {
          x += DIRS[side][0]; y += DIRS[side][1];
          const back = (side + 2) % 4;
          cw = !cw;
          c = cw ? back : (back + 3) % 4;
        } else {
          c = cw ? (c + 1) % 4 : (c + 3) % 4;
        }
      }
      lines.push(line);
    }
  }
  return lines;
}

/** gap -> [line index, line index] for the two passes of the line at that gap. */
export function linesAtGaps(k, lines = trace(k)) {
  const owner = new Map();
  lines.forEach((l, i) => l.forEach((s) => owner.set(`${s.x},${s.y},${s.c}`, i)));
  const at = new Map();
  for (const g of gaps(k)) {
    const [[ax, ay], [bx, by]] = gapEnds(g);
    const side = g.endsWith('h') ? 1 : 2;
    const a1 = owner.get(`${ax},${ay},${side}`);
    const a0 = owner.get(`${ax},${ay},${(side + 3) % 4}`);
    // Crossed: the two corners of the near dot belong to the two passes.
    // Open: one pass stays on each side of the gap.
    if (!k.open.has(g)) at.set(g, [a0, a1]);
    else at.set(g, [a0, owner.get(`${bx},${by},${(side + 2) % 4}`)]);
  }
  return at;
}

/**
 * Fewest changes that leave a single line.
 * Where two different lines meet at a gap, flipping that gap splices them into
 * one, so `lines - 1` flips are enough. One flip can never remove more than one
 * line (it changes the mod-2 Laplacian by a rank-one matrix), so fewer cannot work.
 * Lines never meet if the dots are in separate islands; those stay separate.
 */
export function unify(k, prefer = () => Math.random()) {
  const next = clone(k);
  const flips = [];
  for (;;) {
    const lines = trace(next);
    if (lines.length < 2) break;
    const choices = [...linesAtGaps(next, lines)].filter(([, [a, b]]) => a !== b).map(([g]) => g);
    if (!choices.length) break;
    let best = choices[0], score = Infinity;
    for (const g of choices) { const s = prefer(g, next); if (s < score) { score = s; best = g; } }
    flip(next, best);
    flips.push(best);
  }
  return { kolam: next, flips };
}
export function flip(k, g) { k.open.has(g) ? k.open.delete(g) : k.open.add(g); return k; }

function laplacian(k) {
  const ids = [...k.dots];
  const at = new Map(ids.map((s, i) => [s, i]));
  const L = ids.map(() => new Array(ids.length).fill(0));
  for (const g of gaps(k)) {
    if (k.open.has(g)) continue;
    const [a, b] = gapEnds(g);
    const i = at.get(key(...a)), j = at.get(key(...b));
    L[i][i]++; L[j][j]++; L[i][j]--; L[j][i]--;
  }
  return L;
}

/** Number of lines from algebra alone: the nullity of the Laplacian over GF(2). */
export function linesByAlgebra(k) {
  const L = laplacian(k).map((r) => r.reduce((m, v, i) => (v & 1 ? m | (1n << BigInt(i)) : m), 0n));
  let rank = 0;
  for (let c = 0; c < L.length; c++) {
    const bit = 1n << BigInt(c);
    const p = L.findIndex((r, i) => i >= rank && r & bit);
    if (p < 0) continue;
    [L[rank], L[p]] = [L[p], L[rank]];
    for (let i = 0; i < L.length; i++) if (i !== rank && L[i] & bit) L[i] ^= L[rank];
    rank++;
  }
  return L.length - rank;
}

/** Exact number of spanning trees (Kirchhoff, by fraction-free elimination). */
export function spanningTrees(k) {
  const M = laplacian(k).slice(1).map((r) => r.slice(1).map(BigInt));
  const n = M.length;
  let prev = 1n, sign = 1n;
  for (let i = 0; i < n - 1; i++) {
    if (M[i][i] === 0n) {
      const p = M.findIndex((r, j) => j > i && r[i] !== 0n);
      if (p < 0) return 0n;
      [M[i], M[p]] = [M[p], M[i]];
      sign = -sign;
    }
    for (let r = i + 1; r < n; r++) {
      for (let c = i + 1; c < n; c++) M[r][c] = (M[r][c] * M[i][i] - M[r][i] * M[i][c]) / prev;
    }
    prev = M[i][i];
  }
  return n ? sign * M[n - 1][n - 1] : 1n;
}

// ---- layouts -------------------------------------------------------------

export function layout(kind, n, m = n) {
  const dots = [];
  if (kind === 'diamond') {
    const r = (n - 1) / 2;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (Math.abs(x - r) + Math.abs(y - r) <= r + 1e-9 + (n % 2 ? 0 : 0.5)) dots.push(key(x, y));
  } else {
    for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) dots.push(key(x, y));
  }
  return dots;
}

// ---- symmetry ------------------------------------------------------------

export function bounds(dots) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of dots) { const [x, y] = parse(s); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, y0, x1, y1 };
}
/** Images of a gap under a symmetry about the centre of the layout. */
export function orbit(g, dots, sym) {
  const { x0, y0, x1, y1 } = bounds(dots);
  const sx = x0 + x1, sy = y0 + y1;
  const d = (sx - sy) / 2, e = (sx + sy) / 2;
  const maps = {
    none: [],
    turn2: [([x, y]) => [sx - x, sy - y]],
    turn4: [([x, y]) => [e - y, x - d], ([x, y]) => [sx - x, sy - y], ([x, y]) => [y + d, e - x]],
    mirror: [([x, y]) => [sx - x, y]],
  }[sym];
  const out = new Set([g]);
  const [a, b] = gapEnds(g);
  for (const f of maps) {
    const p = f(a), q = f(b);
    const [m, n] = p[0] < q[0] || p[1] < q[1] ? [p, q] : [q, p];
    out.add(`${m[0]},${m[1]},${m[0] !== n[0] ? 'h' : 'v'}`);
  }
  return [...out];
}

export function rng(seed) { // mulberry32
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/**
 * A random kolam that is one line and keeps the symmetry asked for. Opens whole
 * orbits of gaps at a time and walks towards a single line. Returns null if the
 * search runs out; not every layout has a symmetric single-line kolam.
 */
export function compose(dots, sym, rand, density = 0.22, tries = 80) {
  const base = make(dots);
  const all = gaps(base);
  const seen = new Set(), orbits = [];
  for (const g of all) {
    if (seen.has(g)) continue;
    const o = orbit(g, base.dots, sym);
    if (o.some((q) => !all.includes(q))) return null; // this layout does not have that symmetry itself
    o.forEach((q) => seen.add(q));
    orbits.push(o);
  }
  for (let t = 0; t < tries; t++) {
    const k = make(dots);
    for (const o of orbits) if (rand() < density) o.forEach((g) => k.open.add(g));
    let count = trace(k).length;
    for (let step = 0; step < 60 && count > 1; step++) {
      const o = orbits[Math.floor(rand() * orbits.length)];
      o.forEach((g) => flip(k, g));
      const c = trace(k).length;
      if (c <= count) count = c; else o.forEach((g) => flip(k, g));
    }
    if (count === 1) return k;
  }
  return null;
}

// ---- sharing -------------------------------------------------------------

/** Compact text form: bounding box, one bit per cell, one bit per gap. */
export function encode(k) {
  const { x0, y0, x1, y1 } = bounds(k.dots);
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  let bits = '';
  const list = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const has = k.dots.has(key(x + x0, y + y0));
    bits += has ? 1 : 0;
    if (has) list.push([x + x0, y + y0]);
  }
  for (const [x, y] of list) {
    if (k.dots.has(key(x + 1, y))) bits += k.open.has(`${x},${y},h`) ? 1 : 0;
    if (k.dots.has(key(x, y + 1))) bits += k.open.has(`${x},${y},v`) ? 1 : 0;
  }
  let s = '';
  for (let i = 0; i < bits.length; i += 5) s += parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2).toString(32);
  return `${w}x${h}-${s}`;
}
export function decode(text) {
  const m = /^(\d{1,2})x(\d{1,2})-([0-9a-v]+)$/.exec(text || '');
  if (!m) return null;
  const w = +m[1], h = +m[2];
  if (!w || !h || w > 13 || h > 13) return null;
  const bits = [...m[3]].map((c) => parseInt(c, 32).toString(2).padStart(5, '0')).join('');
  let i = 0;
  const k = make([]), list = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (bits[i++] === '1') { k.dots.add(key(x, y)); list.push([x, y]); }
  if (!list.length) return null;
  for (const [x, y] of list) {
    if (k.dots.has(key(x + 1, y)) && bits[i++] === '1') k.open.add(`${x},${y},h`);
    if (k.dots.has(key(x, y + 1)) && bits[i++] === '1') k.open.add(`${x},${y},v`);
  }
  return k;
}
