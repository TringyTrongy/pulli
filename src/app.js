import * as K from './kolam.js';
import { box, pathOf, toDXF, toSVG } from './shape.js';
import { WEEKDAYS, tamilDate, todayInIndia } from './tamil.js';

const $ = (id) => document.getElementById(id);
const INKS = ['#c8102e', '#1c3fae', '#00784a', '#16181d', '#c2187a', '#d95f00', '#5b2a9d', '#007a8a', '#7a4a12'];
const MAX = 9;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const ns = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, cls) => { const e = document.createElementNS(ns, tag); for (const a in attrs) e.setAttribute(a, attrs[a]); if (cls) e.setAttribute('class', cls); return e; };
const wait = (ms) => new Promise((r) => setTimeout(r, calm.matches ? Math.min(ms, 60) : ms));

let k, past = [], anim = new Map(), job = 0, cursor = null, note = '';
const svg = $('kolam');
const opt = (n) => document.querySelector(`input[name=${n}]:checked`).value;
let size = 5;

// ---- drawing the sheet ---------------------------------------------------

/** The view keeps an extra ring of empty spots so dots can be added at the edge. */
function frame() {
  const b = K.bounds(k.dots);
  const room = (lo, hi) => (hi - lo + 1 < MAX ? 1 : 0);
  const rx = room(b.x0, b.x1), ry = room(b.y0, b.y1);
  return { x0: b.x0 - rx, x1: b.x1 + rx, y0: b.y0 - ry, y1: b.y1 + ry, b };
}
// Lines differ by pattern as well as ink, so they can be told apart without colour.
const CORES = ['', '0', '.001 .11', '.16 .1', '.001 .07 .16 .07', '.05 .05', '.3 .12', '.001 .2', '.1 .16'];
let lineEls = [];
function build() {
  const { x0, x1, y0, y1, b } = frame();
  const pad = x1 > b.x1 || y1 > b.y1 ? 0.85 : 0.35; // room for the ring of empty spots
  svg.setAttribute('viewBox', `${b.x0 - pad - 0.25} ${b.y0 - pad - 0.25} ${b.x1 - b.x0 + 2 * pad + 0.5} ${b.y1 - b.y0 + 2 * pad + 0.5}`);
  svg.style.overflow = 'hidden';
  svg.replaceChildren();
  const gLines = el('g', { id: 'gl' }), gCores = el('g', { id: 'gc' }), gDots = el('g'), gHits = el('g');
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const has = k.dots.has(K.key(x, y));
    const inside = x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1;
    gDots.append(el('circle', { cx: x, cy: y, r: has ? 0.055 : 0.06 }, has ? 'dot' : inside ? 'ghost' : 'ghost edge'));
    gHits.append(el('circle', { cx: x, cy: y, r: 0.24, 'data-dot': K.key(x, y) }, 'hit'), el('circle', { cx: x, cy: y, r: 0.13 }, 'ring'));
  }
  for (const g of K.gaps(k)) {
    const [p, q] = K.gapEnds(g);
    const cx = (p[0] + q[0]) / 2, cy = (p[1] + q[1]) / 2;
    gHits.append(el('circle', { cx, cy, r: 0.255, 'data-gap': g }, 'hit'), el('circle', { cx, cy, r: 0.19, 'data-ring': g }, 'ring'));
  }
  svg.append(gLines, gCores, gDots, gHits, el('rect', {}, 'cursor'));
  placeCursor();
  lines();
}
function lines() {
  const g = svg.querySelector('#gl');
  const t = K.trace(k).sort((a, b) => b.length - a.length);
  while (lineEls.length > t.length || (lineEls[0] && lineEls[0].parentNode !== g)) lineEls.pop()?.remove();
  t.forEach((l, i) => {
    if (!lineEls[i]) { lineEls[i] = el('path', {}, 'line'); g.append(lineEls[i]); }
    lineEls[i].setAttribute('d', pathOf(k, l, anim));
    lineEls[i].setAttribute('stroke', INKS[i % INKS.length]);
  });
  svg.querySelector('#gc').replaceChildren(...(t.length > 1 ? t.map((_, i) => core(lineEls[i].getAttribute('d'), i)).filter(Boolean) : []));
}
function core(d, i) { const c = CORES[i % CORES.length]; return c && el('path', { d, 'stroke-dasharray': c === '0' ? 'none' : c }, 'core'); }
let ticking = false;
/** Ease the given gaps from where they were to where they now are. */
function ease(gs) {
  if (calm.matches) { anim.clear(); lines(); return; }
  const start = performance.now();
  for (const g of gs) anim.set(g, k.open.has(g) ? 0 : 1);
  const from = new Map(gs.map((g) => [g, start]));
  ease.jobs = new Map([...(ease.jobs || []), ...from]);
  if (ticking) return;
  ticking = true;
  const step = (now) => {
    for (const [g, s] of ease.jobs) {
      const t = Math.min(1, Math.max(0, (now - s) / 420)), e = 1 - (1 - t) ** 4;
      if (t >= 1) { anim.delete(g); ease.jobs.delete(g); } else anim.set(g, k.open.has(g) ? e : 1 - e);
    }
    lines();
    if (ease.jobs.size) requestAnimationFrame(step); else ticking = false;
  };
  requestAnimationFrame(step);
}

// ---- words ---------------------------------------------------------------

const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const word = (n) => WORDS[n] || String(n);
function islands() {
  const left = new Set(k.dots); let n = 0;
  while (left.size) {
    n++;
    const stack = [left.values().next().value]; left.delete(stack[0]);
    while (stack.length) { const [x, y] = K.parse(stack.pop()); for (const [dx, dy] of K.DIRS) { const s = K.key(x + dx, y + dy); if (left.delete(s)) stack.push(s); } }
  }
  return n;
}
function tell() {
  const n = K.trace(k).length, isl = islands(), trees = K.spanningTrees(k);
  $('big').textContent = n;
  $('unit').textContent = n === 1 ? 'line' : 'lines';
  $('unitTa').textContent = n === 1 ? 'கோடு' : 'கோடுகள்';
  const need = n - isl;
  let s;
  if (note) s = note;
  else if (n === 1) s = 'One unbroken line. You could draw it without lifting your hand.';
  else if (isl > 1) s = `The dots are in ${isl} separate groups, and no line can pass between groups. Add a dot to join them.`;
  else s = `${word(n)} separate lines. ${word(need)} ${need === 1 ? 'change makes' : 'changes make'} it one, and nothing smaller will do.`;
  $('says').textContent = s;
  if (s.startsWith('No single line')) { const a = document.createElement('a'); a.href = '#proof'; a.textContent = 'Why not?'; a.onclick = (e) => { e.preventDefault(); $('proof').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' }); $('proof').focus({ preventScroll: true }); }; $('says').append(' ', a); }
  $('fDots').textContent = k.dots.size;
  $('fCross').textContent = K.gaps(k).filter((g) => !k.open.has(g)).length;
  const t = trees.toString();
  if (t.length > 15) { const p = document.createElement('sup'); p.textContent = t.length - 1; $('fTrees').replaceChildren(`${t[0]}.${t.slice(1, 4)} × 10`, p); } else $('fTrees').textContent = trees.toLocaleString('en-IN');
  $('fTrees').title = t;
  $('fOdd').textContent = trees === 0n ? 'zero, so not one line' : trees & 1n ? 'odd, so one line' : 'even, so not one line';
  $('unify').disabled = need < 1;
  $('unify').textContent = n === 1 ? 'It is one line' : isl > 1 ? (need < 1 ? 'One line per group' : 'Make it one line per group') : 'Make it one line';
  $('undo').disabled = !past.length;
  svg.setAttribute('aria-label', `Kolam of ${k.dots.size} dots, ${n} ${n === 1 ? 'line' : 'lines'}`);
  $('size').textContent = size;
  $('less').disabled = size <= 2; $('more').disabled = size >= MAX;
}
function save() { history.replaceState(null, '', '#' + K.encode(k)); }
function remember() { past.push(K.clone(k)); if (past.length > 200) past.shift(); }
/** Stop whatever is animating. Every action calls this first. */
function halt() { job++; note = ''; anim.clear(); ease.jobs?.clear(); svg.querySelectorAll('.pen').forEach((p) => p.remove()); svg.querySelectorAll('.hot').forEach((r) => r.classList.remove('hot')); lineEls.forEach((l) => { l.style.cssText = ''; }); const c = svg.querySelector('#gc'); if (c) c.style.opacity = ''; return job; }

// ---- actions -------------------------------------------------------------

function change(g) { halt(); remember(); K.flip(k, g); ease([g]); tell(); save(); }
function toggleDot(s) {
  const [x, y] = K.parse(s);
  halt();
  if (k.dots.has(s)) {
    if (k.dots.size === 1) return;
    remember();
    for (let d = 0; d < 4; d++) k.open.delete(K.gapKey(x, y, d));
    k.dots.delete(s);
  } else {
    const b = K.bounds(k.dots);
    if (Math.max(b.x1, x) - Math.min(b.x0, x) >= MAX || Math.max(b.y1, y) - Math.min(b.y0, y) >= MAX) return;
    remember(); k.dots.add(s);
  }
  build(); tell(); save();
}

/** Of many equally short answers, take the one that spoils the pattern least. */
function bestUnify() {
  const syms = ['turn4', 'turn2', 'mirror'];
  let best = null, low = Infinity;
  for (let i = 0; i < 40; i++) {
    const r = K.unify(k);
    let bad = Infinity;
    for (const s of syms) {
      let m = 0;
      const all = new Set(K.gaps(r.kolam));
      for (const g of r.kolam.open) for (const q of K.orbit(g, k.dots, s)) if (all.has(q) && !r.kolam.open.has(q)) m++;
      bad = Math.min(bad, m);
    }
    if (bad < low) { low = bad; best = r; }
  }
  return best;
}
async function unify() {
  const me = halt();
  const { flips } = bestUnify();
  if (!flips.length) return;
  let kept = false;
  for (const g of flips) {
    const ring = svg.querySelector(`[data-ring="${g}"]`);
    ring?.classList.add('hot');
    await wait(380); if (job !== me) return;
    if (!kept) { remember(); kept = true; }
    K.flip(k, g); ease([g]); tell(); save();
    bump();
    await wait(620); if (job !== me) return;
    ring?.classList.remove('hot');
  }
  const did = `${word(flips.length)} ${flips.length === 1 ? 'change' : 'changes'}`;
  note = K.trace(k).length === 1 ? `${did}, and it is one unbroken line.` : `${did}. That is one line for each separate group. Add a dot to join them.`;
  tell();
  await draw(true);
}
function bump() {
  if (!calm.matches) $('big').animate([{ transform: 'translateY(-14%) rotate(-3deg)', clipPath: 'inset(0 0 100% 0)' }, { transform: 'none', clipPath: 'inset(0 0 -20% 0)' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
}
async function draw(keep) {
  if (keep !== true) halt();
  const me = ++job;
  anim.clear(); ease.jobs?.clear();
  lines();
  const els = [...lineEls], cores = svg.querySelector('#gc');
  cores.style.opacity = 0;
  els.forEach((p) => { p.style.opacity = 0.12; });
  if (calm.matches) { // no travelling pen: show each line on its own for a moment
    for (const p of els) {
      p.style.opacity = 1;
      await new Promise((r) => setTimeout(r, 900));
      if (job !== me) return;
      p.style.opacity = 0.12;
    }
    els.forEach((p) => { p.style.opacity = ''; }); cores.style.opacity = '';
    return;
  }
  for (const p of els) {
    const L = p.getTotalLength();
    const copy = p.cloneNode(); copy.style.cssText = `opacity:1;stroke-dasharray:${L} ${L}`;
    const pen = el('circle', { r: 0.085 }, 'pen'); pen.style.fill = p.getAttribute('stroke');
    p.after(copy); svg.append(pen);
    const T = Math.min(9000, 700 + L * 95), s = performance.now();
    await new Promise((done) => {
      const step = (now) => {
        if (job !== me) { copy.remove(); pen.remove(); return done(); }
        const t = Math.min(1, (now - s) / T), at = p.getPointAtLength(L * t);
        copy.style.strokeDashoffset = L * (1 - t); pen.setAttribute('cx', at.x); pen.setAttribute('cy', at.y);
        t < 1 ? requestAnimationFrame(step) : done();
      };
      requestAnimationFrame(step);
    });
    copy.remove(); pen.remove();
    if (job !== me) return;
    p.style.opacity = '';
  }
  cores.style.opacity = '';
}

function fresh(rand = Math.random) {
  const dots = K.layout(opt('kind'), size), sym = opt('sym');
  if (opt('start') === 'one') {
    const one = size % 2 === 0 && sym.startsWith('turn') ? null : K.compose(dots, sym, rand);
    if (one) return [one, ''];
    const k2 = scatter(dots, sym, rand);
    return [k2, size % 2 === 0 && sym.startsWith('turn')
      ? `No single line exists with that symmetry on ${size} dots across.`
      : 'I looked and did not find a single line with that symmetry. This one has more.'];
  }
  return [scatter(dots, sym, rand), ''];
}
/** A symmetric kolam with a few lines in it: enough to need fixing, few enough to follow. */
function scatter(dots, sym, rand) {
  const base = K.make(dots), all = new Set(K.gaps(base));
  let pick = base, off = Infinity;
  for (let t = 0; t < 60; t++) {
    const c = K.make(dots);
    for (const g of all) if (rand() < (sym === 'turn4' ? 0.07 : sym === 'none' ? 0.24 : 0.13)) for (const q of K.orbit(g, base.dots, sym)) if (all.has(q)) c.open.add(q);
    const n = K.trace(c).length, d = Math.abs(n - 3.4);
    if (n > 1 && d < off) { off = d; pick = c; if (n === 3 || n === 4) break; }
  }
  return pick;
}
/** Tear the top sheet away and show the next one beneath. */
function tear(next) {
  halt();
  const sheet = $('sheet');
  if (!calm.matches) {
    const old = sheet.cloneNode(true);
    old.removeAttribute('id'); old.classList.add('gone'); old.setAttribute('aria-hidden', 'true'); old.inert = true;
    old.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id'));
    old.style.height = sheet.offsetHeight + 'px';
    const w = 48, rag = Array.from({ length: w + 1 }, (_, i) => `${(i / w * 100).toFixed(2)}% ${(6 + Math.random() * 9).toFixed(1)}px`).join(',');
    old.style.clipPath = `polygon(${rag},100% 100%,0 100%)`;
    sheet.after(old);
    old.animate([
      { transform: 'none', transformOrigin: '0 0' },
      { transform: 'rotate(5deg) translateY(10px)', transformOrigin: '0 0', offset: 0.28, easing: 'cubic-bezier(.5,0,.9,.4)' },
      { transform: 'translate(-12%, 118vh) rotate(-16deg)', transformOrigin: '0 0' },
    ], { duration: 950, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }).finished.finally(() => old.remove());
  }
  remember();
  [k, note] = next || fresh();
  cursor = null;
  build(); tell(); save();
}

// ---- input ---------------------------------------------------------------

svg.addEventListener('click', (e) => {
  const { gap, dot } = e.target.dataset;
  if (gap) change(gap); else if (dot) toggleDot(dot);
});
function placeCursor() {
  const r = svg.querySelector('.cursor');
  if (!r) return;
  const b = K.bounds(k.dots);
  cursor ||= [2 * b.x0 + 1, 2 * b.y0];
  const f = frame();
  cursor = [Math.max(2 * f.x0, Math.min(2 * f.x1, cursor[0])), Math.max(2 * f.y0, Math.min(2 * f.y1, cursor[1]))];
  for (const [a, v] of [['x', cursor[0] / 2 - 0.2], ['y', cursor[1] / 2 - 0.2], ['width', 0.4], ['height', 0.4]]) r.setAttribute(a, v);
}
/** Say what the keyboard cursor is on. */
function readCursor(extra = '') {
  const [x, y] = cursor, ex = x % 2 === 0, ey = y % 2 === 0, b = K.bounds(k.dots), at = (v, o) => Math.floor(v / 2) - o + 1;
  let s = 'Empty';
  if (ex && ey) s = `${k.dots.has(K.key(x / 2, y / 2)) ? 'Dot' : 'No dot'}, column ${at(x, b.x0)}, row ${at(y, b.y0)}`;
  else if (ex !== ey) { const g = ex ? `${x / 2},${(y - 1) / 2},v` : `${(x - 1) / 2},${y / 2},h`; if (K.gaps(k).includes(g)) s = `${k.open.has(g) ? 'Open' : 'Crossed'}, ${ex ? 'below' : 'right of'} column ${at(x, b.x0)}, row ${at(y, b.y0)}`; }
  $('spot').textContent = s + extra;
}
let armed = false; // Enter and Space only act once the keyboard cursor has been in use
svg.addEventListener('focus', () => { armed = svg.matches(':focus-visible'); });
svg.addEventListener('pointerdown', () => { armed = false; });
svg.addEventListener('keydown', (e) => {
  const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (mv) { e.preventDefault(); armed = true; cursor = [cursor[0] + mv[0], cursor[1] + mv[1]]; placeCursor(); return readCursor(); }
  if ((e.key === 'Enter' || e.key === ' ') && !armed) return e.preventDefault(); // no visible cursor yet
  const [x, y] = cursor, ex = x % 2 === 0, ey = y % 2 === 0;
  if (e.key === 'Enter' && ex !== ey) {
    const g = ex ? `${x / 2},${(y - 1) / 2},v` : `${(x - 1) / 2},${y / 2},h`;
    if (K.gaps(k).includes(g)) { change(g); readCursor(`. ${$('says').textContent}`); }
  } else if (e.key === ' ') { e.preventDefault(); if (ex && ey) { const n = k.dots.size; toggleDot(K.key(x / 2, y / 2)); readCursor(k.dots.size === n ? '. No change: the grid is full, or this is the last dot.' : ''); } }
});
$('try4').onclick = () => {
  size = 4;
  for (const [n, v] of [['kind', 'square'], ['sym', 'turn4'], ['start', 'one']]) document.querySelector(`input[name=${n}][value=${v}]`).checked = true;
  $('sheet').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth', block: 'center' });
  tear();
};
$('unify').onclick = unify;
$('draw').onclick = () => draw();
$('tear').onclick = () => tear();
$('less').onclick = () => { size--; tear(); };
$('more').onclick = () => { size++; tear(); };
document.querySelectorAll('.tools input').forEach((i) => i.addEventListener('change', () => tear()));
$('undo').onclick = () => { halt(); if (past.length) { k = past.pop(); fit(); build(); tell(); save(); } };
$('link').onclick = async (e) => {
  const b = e.currentTarget;
  save();
  try { await navigator.clipboard.writeText(location.href); b.textContent = 'Copied'; $('spot').textContent = 'Link copied'; } catch { b.textContent = 'Copy the address bar'; }
  setTimeout(() => { b.textContent = 'Copy link'; }, 1600);
};
function give(name, blob) { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }
$('svg').onclick = () => give('kolam.svg', new Blob([toSVG(k, INKS)], { type: 'image/svg+xml' }));
$('dxf').onclick = () => give('kolam.dxf', new Blob([toDXF(k)], { type: 'application/dxf' }));
$('png').onclick = async () => {
  const { w, h } = box(k), scale = 2000 / Math.max(w, h);
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(toSVG(k, INKS));
  await img.decode();
  const c = document.createElement('canvas'); c.width = w * scale; c.height = h * scale;
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  c.toBlob((b) => give('kolam.png', b));
};
addEventListener('hashchange', () => { const n = K.decode(location.hash.slice(1)); if (n && K.encode(n) !== K.encode(k)) { halt(); remember(); k = n; fit(); build(); tell(); } });

// ---- the rest of the page ------------------------------------------------

function strip() {
  const s = $('border'), h = s.clientHeight || 44, unit = h / 2.5;
  const n = Math.ceil(innerWidth / unit) + 2 | 1; // 2 rows by an odd number of columns is always one line
  const b = K.make(K.layout('square', n, 2));
  s.setAttribute('viewBox', `0 -.75 ${innerWidth / unit} 2.5`);
  s.replaceChildren(...K.trace(b).map((l) => el('path', { d: pathOf(b, l), fill: 'none', stroke: '#ffc20e', 'stroke-width': 0.09 })), ...[...b.dots].map(K.parse).map(([x, y]) => el('circle', { cx: x, cy: y, r: 0.08, fill: '#fff' })));
}
/** Small kolam with every one of its spanning trees listed beneath it. */
function figure(id, w, h, say) {
  const m = K.make(K.layout('square', w, h)), E = K.gaps(m).map(K.gapEnds), ids = [...m.dots], trees = [];
  for (let mask = 0; mask < 1 << E.length; mask++) {
    const up = new Map(ids.map((s) => [s, s])), find = (s) => (up.get(s) === s ? s : find(up.get(s)));
    const pick = E.filter((_, i) => mask >> i & 1);
    if (pick.length !== ids.length - 1) continue;
    if (pick.every(([a, b]) => { const p = find(K.key(...a)), q = find(K.key(...b)); up.set(p, q); return p !== q; })) trees.push(pick);
  }
  const big = el('svg', { viewBox: `-.62 -.62 ${w + 0.24} ${h + 0.24}`, role: 'img', 'aria-label': `${w} by ${h} kolam` });
  K.trace(m).forEach((l, i) => big.append(el('path', { d: pathOf(m, l), stroke: INKS[i], 'stroke-width': 0.07, fill: 'none' })));
  if (K.trace(m).length > 1) K.trace(m).forEach((l, i) => { const c = core(pathOf(m, l), i); if (c) big.append(c); });
  ids.map(K.parse).forEach(([x, y]) => big.append(el('circle', { cx: x, cy: y, r: 0.05 })));
  big.style.maxHeight = '210px';
  const list = document.createElement('div'); list.className = 'trees'; list.setAttribute('aria-hidden', 'true');
  for (const t of trees) {
    const s = el('svg', { viewBox: `-.3 -.3 ${w - 0.4} ${h - 0.4}` });
    for (const [a, b] of t) s.append(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: '#16181d', 'stroke-width': 0.1, 'stroke-linecap': 'round' }));
    ids.map(K.parse).forEach(([x, y]) => s.append(el('circle', { cx: x, cy: y, r: 0.13 })));
    list.append(s);
  }
  const cap = document.createElement('figcaption'); cap.textContent = say(trees.length, K.trace(m).length);
  $(id).append(big, list, cap);
}
function dateline() {
  const { y, m, d, w } = todayInIndia(), t = tamilDate(y, m, d);
  $('dateTa').innerText = `${t.ta} ${t.day}\n${WEEKDAYS[w]}`;
  $('dateEn').innerText = `${t.en} ${t.day}\n` + new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  return y * 10000 + m * 100 + d;
}
function fit() { const b = K.bounds(k.dots); size = Math.max(2, Math.min(MAX, Math.max(b.x1 - b.x0, b.y1 - b.y0) + 1)); }
const seed = dateline();
k = K.decode(location.hash.slice(1));
if (!k) [k] = fresh(K.rng(seed)); // same first sheet for everyone, new each day
fit();
build(); tell(); strip();
addEventListener('resize', strip);
figure('fig4', 2, 2, (t, l) => `${t} spanning trees. Even, so ${l} lines.`);
figure('fig15', 3, 2, (t, l) => `${t} spanning trees. Odd, so ${l} line.`);
