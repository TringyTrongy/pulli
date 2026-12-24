// Geometry: turns strokes from kolam.js into curves. One unit = dot spacing.
import { DIRS, gapKey, key, trace, parse } from './kolam.js';

export const REACH = 0.34; // how far from its dot the line passes on an open side
const corner = [0, 1, 2, 3].map((c) => [DIRS[c], DIRS[(c + 1) % 4]]);

/** Openness of a side: 0 crossed, 1 open, in between while a change is animating. */
export function openness(k, x, y, d, anim) {
  const [dx, dy] = DIRS[d];
  if (!k.dots.has(key(x + dx, y + dy))) return 1;
  const g = gapKey(x, y, d);
  if (anim && anim.has(g)) return anim.get(g);
  return k.open.has(g) ? 1 : 0;
}

/** Cubic for the stroke round corner c of dot (x, y), travelling clockwise. */
export function cornerCurve(k, x, y, c, anim) {
  const [u, v] = corner[c];
  const a = openness(k, x, y, c, anim), b = openness(k, x, y, (c + 1) % 4, anim);
  const ra = 0.5 + (REACH - 0.5) * a, rb = 0.5 + (REACH - 0.5) * b;
  const p0 = [x + u[0] * ra, y + u[1] * ra], p3 = [x + v[0] * rb, y + v[1] * rb];
  // Leaves side c heading towards side c+1; turns in towards the dot by 45 degrees at a crossing.
  const ta = (Math.PI / 4) * (1 - a), tb = (Math.PI / 4) * (1 - b);
  const t0 = [v[0] * Math.cos(ta) - u[0] * Math.sin(ta), v[1] * Math.cos(ta) - u[1] * Math.sin(ta)];
  const t1 = [-u[0] * Math.cos(tb) + v[0] * Math.sin(tb), -u[1] * Math.cos(tb) + v[1] * Math.sin(tb)];
  const turn = Math.acos(Math.max(-1, Math.min(1, t0[0] * t1[0] + t0[1] * t1[1])));
  const chord = Math.hypot(p3[0] - p0[0], p3[1] - p0[1]);
  const h = turn < 1e-3 ? chord / 3 : (chord * (4 / 3) * Math.tan(turn / 4)) / (2 * Math.sin(turn / 2));
  return [p0, [p0[0] + t0[0] * h, p0[1] + t0[1] * h], [p3[0] - t1[0] * h, p3[1] - t1[1] * h], p3];
}
export function strokeCurve(k, s, anim) {
  const q = cornerCurve(k, s.x, s.y, s.c, anim);
  return s.cw ? q : q.reverse();
}
const f = (n) => +n.toFixed(4);
export function pathOf(k, line, anim) {
  let d = '', last = null;
  for (const s of line) {
    const [a, b, c, e] = strokeCurve(k, s, anim);
    if (!last || Math.hypot(a[0] - last[0], a[1] - last[1]) > 1e-3) d += `M${f(a[0])} ${f(a[1])}`;
    d += `C${f(b[0])} ${f(b[1])} ${f(c[0])} ${f(c[1])} ${f(e[0])} ${f(e[1])}`;
    last = e;
  }
  return anim && anim.size ? d : d + 'Z';
}
export function sample(k, line, per = 12) {
  const pts = [];
  for (const s of line) {
    const [a, b, c, e] = strokeCurve(k, s);
    for (let i = 0; i < per; i++) {
      const t = i / per, m = 1 - t;
      pts.push([0, 1].map((j) => m * m * m * a[j] + 3 * m * m * t * b[j] + 3 * m * t * t * c[j] + t * t * t * e[j]));
    }
  }
  return pts;
}

// ---- files ---------------------------------------------------------------

export function toSVG(k, inks, mm = 20) {
  const { minX, minY, w, h } = box(k);
  const lines = trace(k);
  const dots = [...k.dots].map(parse).map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".045"/>`).join('');
  const paths = lines.map((l, i) => `<path id="line-${i + 1}" d="${pathOf(k, l)}" stroke="${inks[i % inks.length]}"/>`).join('\n  ');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * mm}mm" height="${h * mm}mm" viewBox="${minX} ${minY} ${w} ${h}">
 <g id="dots" fill="#16181d">${dots}</g>
 <g id="lines" fill="none" stroke-width=".07" stroke-linejoin="round">
  ${paths}
 </g>
</svg>
`;
}
/** R12 DXF in millimetres: one closed polyline per line, dots as circles on their own layer. */
export function toDXF(k, mm = 20) {
  const out = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES'];
  const n = (v) => (v * mm).toFixed(4);
  trace(k).forEach((l, i) => {
    const layer = `LINE_${i + 1}`;
    out.push('0', 'POLYLINE', '8', layer, '66', '1', '10', '0.0', '20', '0.0', '30', '0.0', '70', '1');
    for (const [x, y] of sample(k, l)) out.push('0', 'VERTEX', '8', layer, '10', n(x), '20', n(-y), '30', '0.0');
    out.push('0', 'SEQEND', '8', layer);
  });
  for (const s of k.dots) { const [x, y] = parse(s); out.push('0', 'CIRCLE', '8', 'DOTS', '10', n(x), '20', n(-y), '30', '0.0', '40', n(0.045)); }
  out.push('0', 'ENDSEC', '0', 'EOF');
  return out.join('\r\n') + '\r\n';
}
export function box(k, pad = 0.62) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of k.dots) { const [x, y] = parse(s); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { minX: x0 - pad, minY: y0 - pad, w: x1 - x0 + 2 * pad, h: y1 - y0 + 2 * pad };
}
