// ===== SMALL HANDS · PLAY / WORK – child labour, one child up close – p5.js =====
// One child, drawn in a single cream line, with one thing that belongs to childhood, on torn paper:
// a paper plane for a boy, a bow for a girl. Girls / Boys / Boy ⇄ Girl (only the paper changes, every loop).
// Every country is a loop of 10 seconds of this child's time.
// Play = free, light, random motion (noise): the head lifts, the bow flutters, the hand waves.
// Work = one small movement repeated (oscillator): the head bows, the hand scrubs, the bow hangs still.
// The share of the loop spent working = the share of children (5–17) in child labour in that country.
// Visual language: dark olive paper, cream outlines, torn pastel paper. Data: UNICEF, June 2026.
// Needs data.json and geo.json.

// ---------- PARAMETERS ----------
const LOOP = 10;               // seconds in one loop of the child's time
const WORK_HZ = 0.9;           // the rhythm of the repeated movement
const BOIL = 8;                // hand-drawn line boils this many times a second
const WOBBLE = 2.2;            // how shaky the line is
const REVEAL_PX = 1100;        // mouse movement needed to bring up all the numbers
const CREAM = [243, 239, 230];
const PATCHES = [[246, 227, 223], [143, 160, 140], [179, 154, 136], [227, 225, 220]];
const PATCH_LINE = [[199, 140, 140], [77, 92, 74], [92, 66, 52], [42, 47, 74]];

// ---------- STATE ----------
let DATA, GEO, countries = [], order = [], current = 0, mode = 'e', sortBy = 'rate';
let bg, t0 = 0, w = 0, reveal = 0, drawT = 0, outline = null, oldOutline = null, oldA = 0;
let hand, head, body, touring = false, tourT = 0, mx0 = null, my0 = null, ready = 0;

function setup() {
  const c = createCanvas(windowWidth, windowHeight);
  c.parent('stage');
  pixelDensity(Math.min(2, window.devicePixelRatio || 1));
  makeBackground();
  makeFigure();
  loadJSON('data.json', (d) => { DATA = d; if (++ready === 2) init(); });
  loadJSON('geo.json', (g) => { GEO = g; if (++ready === 2) init(); });
}

function init() {
  countries = DATA.countries.map((c, i) => ({ ...c, i }));
  buildUI(); arrange(); goTo(0);
}

const val = (c) => (mode === 'e' ? c.e : c.c);
const valM = (c) => (mode === 'e' ? c.em : c.cm);
const valF = (c) => (mode === 'e' ? c.ef : c.cf);
const has = (c) => val(c) != null;
const fmt = (v) => (v == null ? '–' : (Math.round(v * 10) / 10).toString());
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function arrange() {
  if (sortBy === 'name') order = [...countries].sort((a, b) => a.n.localeCompare(b.n));
  else {
    const withD = countries.filter(has), noD = countries.filter((c) => !has(c)).sort((a, b) => a.n.localeCompare(b.n));
    if (sortBy === 'rate') withD.sort((a, b) => val(b) - val(a));
    else withD.sort((a, b) => ((valF(b) ?? 0) - (valM(b) ?? 0)) - ((valF(a) ?? 0) - (valM(a) ?? 0)));
    order = [...withD, ...noD];
  }
  renderList();
}

function goTo(k) {
  current = (k + order.length) % order.length;
  const c = order[current];
  if (outline) { oldOutline = outline; oldA = 1; }
  outline = makeOutline(c);
  makeSlots();
  t0 = millis() / 1000; reveal = 0; drawT = 0;
  showCountry(c);
  document.querySelectorAll('#list li').forEach((li) => li.classList.toggle('on', +li.dataset.i === c.i));
}

// ---------- THE FIGURE (neck pivot at 0,0 · facing right · y down) ----------
function makeFigure() {
  head = [[-40, 8], [-62, -30], [-78, -90], [-70, -150], [-38, -192], [12, -206], [58, -192], [84, -152], [92, -122], [90, -110], [110, -88], [93, -80], [97, -70], [90, -62], [95, -54], [84, -34], [60, -18], [38, -8], [36, 8]];
  body = [[-215, 360], [-205, 260], [-195, 150], [-140, 76], [-48, 42], [-42, 10], null, [36, 10], [42, 40], [118, 70], [168, 132], [182, 260], [190, 360]];
  hand = [[-6, 16], [-6, -14], [16, -22], [40, -30], [50, -24], [30, -14], [56, -14], [58, -6], [32, -4], [56, 2], [55, 10], [30, 10], [46, 17], [42, 23], [18, 22]];
}


// ---------- LINE HELPERS ----------
function deform(pts, depth, v) {
  for (let d = 0; d < depth; d++) {
    const out = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      out.push(a, [(a[0] + b[0]) / 2 + randomGaussian(0, len * v), (a[1] + b[1]) / 2 + randomGaussian(0, len * v)]);
    }
    pts = out;
  }
  return pts;
}
// Catmull-Rom by hand, so it works in p5 1.x and 2.x
function spline(pts, closed, steps = 6) {
  const out = [], n = pts.length;
  const P = (i) => (closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]);
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    for (let s = 0; s < steps; s++) {
      const t = s / steps, t2 = t * t, t3 = t2 * t;
      out.push([
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]);
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
function boilFrame() { return Math.floor(millis() / (1000 / BOIL)); }
function inkLine(pts, closed, seed, amt = WOBBLE) {
  const f = boilFrame(), sm = spline(pts, closed);
  beginShape();
  sm.forEach((p, i) => vertex(p[0] + (noise(seed + i * 0.15, f * 0.7) - 0.5) * amt * 2, p[1] + (noise(seed + 50 + i * 0.15, f * 0.7) - 0.5) * amt * 2));
  if (closed) endShape(CLOSE); else endShape();
}

// ---------- COUNTRY OUTLINE (cream line, like a cut shape) ----------
function makeOutline(c) {
  const g = GEO[c.n];
  if (!g || !g.r.length) return null;
  let rings = g.r.map((flat) => { const r = []; for (let i = 0; i < flat.length; i += 2) r.push([flat[i] / 1000, flat[i + 1] / 1000]); return r; });
  rings = rings.filter((r) => r.length > 3);
  let total = 0;
  const segs = rings.map((r) => { r.push(r[0]); const cum = [0]; for (let i = 1; i < r.length; i++) cum.push(cum[i - 1] + Math.hypot(r[i][0] - r[i - 1][0], r[i][1] - r[i - 1][1])); const s = { r, cum, start: total, len: cum[cum.length - 1] }; total += s.len; return s; });
  return { segs, total, seed: random(1000) };
}
function drawOutline(o, prog, alpha, cx, cy, size) {
  if (!o) return;
  noFill(); stroke(...CREAM, 255 * alpha); strokeWeight(2.4);
  const L = o.total * prog, f = boilFrame();
  for (const s of o.segs) {
    if (s.start > L) break;
    const upTo = L - s.start;
    beginShape();
    for (let i = 0; i < s.r.length; i++) {
      let p = s.r[i];
      if (s.cum[i] > upTo) { const a = s.r[i - 1], t = (upTo - s.cum[i - 1]) / (s.cum[i] - s.cum[i - 1]); p = [a[0] + (p[0] - a[0]) * t, a[1] + (p[1] - a[1]) * t]; }
      vertex(cx + p[0] * size + (noise(o.seed + i * 0.2, f) - 0.5) * 3, cy + p[1] * size + (noise(o.seed + 9 + i * 0.2, f) - 0.5) * 3);
      if (s.cum[i] > upTo) break;
    }
    endShape();
  }
}

// ---------- SYMBOLS OF CHILDHOOD (from the visual language of "Untold stories") ----------
// girls: bows on torn paper, bows in a single coloured line, a shoe, a doll's face. boys: cars of different kinds.
// They change: each loop the child gets another one, and on the map the pieces swap now and then.
const MUSTARD = [214, 190, 96], WINE = [128, 40, 44], NAVY = [42, 47, 74], BEIGE = [196, 176, 152], BROWN = [128, 96, 38];
const GIRL_SET = ['bow', 'bow', 'bowLine', 'bowLine', 'shoe', 'doll'];   // girls: only the elements of the site
const BOY_SET = ['sedan', 'race', 'truck', 'van', 'beetle'];   // boys: only cars, of different kinds
const FLYING = new Set([]);
const HELD = new Set(['doll', 'shoe', 'sedan', 'race', 'truck', 'van', 'beetle']);   // held in the hand at play, put down on the shoulder at work
const pickSym = (girl) => random(girl ? GIRL_SET : BOY_SET);
const circ = (cx, cy, r, n = 12) => Array.from({ length: n }, (_, i) => [cx + Math.cos(i / n * TWO_PI) * r, cy + Math.sin(i / n * TWO_PI) * r]);

function makeSym(sym, girl) {
  const pals = {
    bow: random([[PATCHES[0], PATCH_LINE[0]], [PATCHES[1], PATCH_LINE[1]], [PATCHES[2], PATCH_LINE[2]], [PATCHES[3], PATCH_LINE[0]]]),
    bowLine: [null, random([CREAM, MUSTARD, WINE])],
    shoe: [PATCHES[0], NAVY],
    doll: [PATCHES[3], [95, 95, 80]],
    plane: [random([PATCHES[1], PATCHES[2]]), PATCH_LINE[1]],
    planeLine: [null, random([CREAM, MUSTARD])],
    ball: [null, random([CREAM, MUSTARD, WINE])],
  };
  if (BOY_SET.includes(sym)) pals[sym] = random() < 0.5 ? [random([PATCHES[1], PATCHES[2], PATCHES[3]]), random([PATCH_LINE[1], PATCH_LINE[3], PATCH_LINE[2]])] : [null, random([CREAM, MUSTARD, WINE])];
  const base = [];
  for (let i = 0; i < 9; i++) { const a = (i / 9) * TWO_PI; base.push([Math.cos(a) * 46 * random(0.8, 1.15), Math.sin(a) * 40 * random(0.8, 1.15)]); }
  return { sym, girl, fill: pals[sym][0], line: pals[sym][1], patch: deform(base, 3, 0.18), seed: random(1000) };
}

// the drawings, in units of about ±46
function symShapes(sym, flap) {
  if (sym === 'bow' || sym === 'bowLine') {
    const k = sym === 'bowLine' ? 1.25 : 1, s = (pts) => pts.map(([x, y]) => [x * k, y * k]);
    return [
      { pts: s([[-4, -2], [-30, -22 - flap], [-36, 4], [-28, 18 + flap * 0.5], [-4, 4]]), closed: true },
      { pts: s([[4, -2], [30, -24 + flap], [37, 2], [28, 17 - flap * 0.5], [4, 4]]), closed: true },
      { pts: s([[-6, -6], [6, -6], [7, 7], [-6, 7]]), closed: true },
      { pts: s([[-3, 6], [-12 - flap, 30], [-18 - flap * 1.5, 40]]) },
      { pts: s([[3, 6], [12 + flap, 30], [16 + flap * 1.5, 41]]) },
    ];
  }
  if (sym === 'plane' || sym === 'planeLine') {
    const k = sym === 'planeLine' ? 1.2 : 1, s = (pts) => pts.map(([x, y]) => [x * k, y * k]);
    return [{ pts: s([[34, 0], [-30, -18 - flap * 0.6], [-14, 0], [-28, 16 + flap * 0.6]]), closed: true }, { pts: s([[34, 0], [-14, 0]]) }, { pts: s([[-14, 0], [-20, 9]]) }];
  }
  // cars, side view (extra points along the edges keep the corners sharp)
  const dense = (pts, closed) => { const o = []; const n = pts.length; for (let i = 0; i < (closed ? n : n - 1); i++) { const a = pts[i], b = pts[(i + 1) % n]; for (let t = 0; t < 1; t += 0.25) o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } if (!closed) o.push(pts[n - 1]); return o; };
  const D = (sh) => SOFT ? sh : sh.map((x) => (x.pts.length > 10 ? x : { ...x, pts: dense(x.pts, !!x.closed) }));
  const wheel = (x, r = 7) => ({ pts: circ(x, 10, r, 10), closed: true });
  if (sym === 'sedan') return D([{ pts: [[-38, 8], [-38, -4], [-22, -6], [-12, -20], [14, -20], [24, -6], [38, -3], [38, 8]], closed: true }, { pts: [[-9, -16], [-9, -6], [20, -6]] }, wheel(-22), wheel(22)]);
  if (sym === 'race') return D([{ pts: [[-40, 8], [-40, 0], [-18, -4], [-8, -13], [6, -13], [12, -4], [42, 1], [42, 8]], closed: true }, { pts: [[-40, 0], [-45, -11], [-33, -11], [-32, -2]] }, wheel(-25, 9), wheel(27, 9)]);
  if (sym === 'truck') return D([{ pts: [[-40, 6], [-40, -22], [6, -22], [6, 6]], closed: true }, { pts: [[6, 6], [6, -12], [24, -12], [34, -2], [38, 6], [6, 6]], closed: true }, wheel(-26), wheel(-9), wheel(26)]);
  if (sym === 'van') return D([{ pts: [[-38, 8], [-38, -22], [26, -22], [38, -6], [38, 8]], closed: true }, { pts: [[-30, -16], [-14, -16], [-14, -6], [-30, -6]], closed: true }, { pts: [[-8, -16], [10, -16], [10, -6], [-8, -6]], closed: true }, wheel(-22), wheel(24)]);
  if (sym === 'beetle') return D([{ pts: [[-36, 8], [-38, -2], [-28, -18], [-6, -26], [16, -22], [32, -8], [38, 8]], closed: true }, { pts: [[-14, -18], [-4, -8], [14, -8], [10, -18]] }, wheel(-22), wheel(22)]);
  if (sym === 'shoe') return [
    { pts: [[-36, 12], [30, 12], [38, 4], [32, -6], [8, -6], [-8, -16], [-30, -12], [-38, 0]], closed: true },
    { pts: [[-6, -14], [12, -4]] },
    { pts: [[-30, 12], [-30, 20], [-20, 20], [-20, 12]] },
  ];
  if (sym === 'doll') return [
    { pts: circ(0, 2, 24, 14), closed: true }, { pts: circ(-19, -20, 8, 8), closed: true }, { pts: circ(19, -20, 8, 8), closed: true },
    { pts: circ(-9, -1, 4.5, 8), closed: true }, { pts: circ(9, -1, 4.5, 8), closed: true }, { pts: [[-8, 12], [0, 16], [8, 12]] },
  ];
  return [{ pts: circ(0, 0, 24, 14), closed: true }, { pts: [[-22, -8], [0, -2], [22, -8]] }, { pts: [[-18, 12], [0, 8], [18, 14]] }];   // ball
}

// draw a symbol through map(pts) → screen points; grey = how much it has lost its colour (work)
function renderSym(el, map, alpha, grey, T, lw, steady = false) {
  const flap = Math.sin(T * 5 + el.seed) * 5 * (1 - grey);
  const gc = (c) => c.map((v, i) => lerp(v, [120, 120, 112][i], grey * 0.7));
  if (el.fill) { noStroke(); fill(...gc(el.fill), 255 * alpha * lerp(1, 0.75, grey)); beginShape(); map(el.patch).forEach((q) => vertex(q[0], q[1])); endShape(CLOSE); }
  const shapes = symShapes(el.sym, flap);
  for (const s of shapes) if (s.fillC) { noStroke(); fill(...gc(s.fillC), 255 * alpha); beginShape(); map(s.pts).forEach((q) => vertex(q[0], q[1])); endShape(CLOSE); }
  noFill(); stroke(...gc(el.line), 255 * alpha); strokeWeight(lw * (el.fill ? 1 : 1.35));
  shapes.forEach((s, i) => { if (!s.noLine) inkLine(map(s.pts), !!s.closed, el.seed + i * 7, steady ? 0 : 0.9); });
}

// ---------- LOOP ----------
// two children face each other: a boy on the left, a girl on the right.
// each has their own loop of 10 seconds, set by the boys' and the girls' figure.
// who: 'girls', 'boys', or 'both' (one child who turns from boy to girl every loop – only the paper changes)
let who = 'both';
const kid = { kind: 'boy', flip: 1, w: 0, seed: 100 };
const kidsUp = [kid];
function draw() {
  image(bg, 0, 0, width, height);
  if (!order.length) return;
  const c = order[current], T = millis() / 1000, dt = Math.min(0.05, deltaTime / 1000);
  const lt = ((T - t0) % LOOP + LOOP) % LOOP;

  // each child's share of work: boys' and girls' figure (the total if the split is missing)
  const t = has(c) ? val(c) : 0;
  const loopN = Math.floor((T - t0) / LOOP);
  kid.kind = who === 'girls' ? 'girl' : who === 'boys' ? 'boy' : (loopN % 2 === 0 ? 'boy' : 'girl');
  kid.rate = has(c) ? (kid.kind === 'boy' ? (valM(c) ?? t) : (valF(c) ?? t)) : 0;
  kid.pop = smooth(0, 0.5, lt);
  const key = `${current}-${loopN}-${kid.kind}`;
  if (kid.elKey !== key) { kid.elKey = key; kid.el = makeSym(pickSym(kid.kind === 'girl'), kid.kind === 'girl'); }
  for (const k of kidsUp) {
    k.from = LOOP * (1 - k.rate / 100);
    k.working = k.rate > 0 && lt >= k.from;
    k.w += ((k.working ? 1 : 0) - k.w) * 0.07;
  }

  if (mx0 !== null) { const mv = Math.hypot(mouseX - mx0, mouseY - my0); if (mv < 200) reveal = Math.min(1, reveal + mv / REVEAL_PX); }
  mx0 = mouseX; my0 = mouseY;
  if (touring) { reveal = Math.min(1, reveal + dt * 0.25); tourT += dt; if (tourT > LOOP + 2) { tourT = 0; goTo(current + 1); } }
  drawT = Math.min(1, drawT + dt / 2.4); oldA = Math.max(0, oldA - dt * 1.5);
  updateNumbers(c);
  if (view === 'map') { drawMap(c, T, mouseX / width - 0.5, mouseY / height - 0.5); return; }

  const px = (mouseX / width - 0.5), py = (mouseY / height - 0.5);
  const left = Math.min(440, width * 0.34), room = width - left;
  const S = Math.min(width, height) / 560;

  // the country, faint, behind both of them
  const ocx = left + room * 0.5 - px * 14, ocy = height * 0.42 - py * 10, osz = Math.min(room * 0.42, height * 0.36);
  if (oldOutline && oldA > 0) drawOutline(oldOutline, 1, 0.3 * oldA, ocx, ocy, osz);
  drawOutline(outline, drawT, 0.3, ocx, ocy, osz);

  // the child, close up
  drawChild(kid, width * 0.6 + px * 30, height * 0.6 + py * 20, S, T);

  drawTimelines(lt);
}

function drawChild(k, x, y, S, T) {
  const w = k.w, free = 1 - w;
  push();
  translate(x + (noise(k.seed, T * 0.3) - 0.5) * 26 * free, y + (noise(k.seed + 9, T * 0.3) - 0.5) * 16 * free);
  scale(S * k.flip, S);
  const beat = Math.sin(T * TWO_PI * WORK_HZ + k.seed);

  noFill(); stroke(...CREAM); strokeWeight(4 / S); strokeJoin(ROUND); strokeCap(ROUND);
  const cut = body.indexOf(null);
  inkLine(body.slice(0, cut), false, k.seed + 11);
  inkLine(body.slice(cut + 1), false, k.seed + 23);

  // the hand
  const hx = lerp(170 + (noise(T * 0.5, k.seed + 3) - 0.5) * 60, 150 + beat * 38, w);
  const hy = lerp(-40 + (noise(T * 0.5, k.seed + 7) - 0.5) * 50, 150 + Math.abs(beat) * 4, w);
  const hr = lerp(-0.9 + (noise(T * 0.4, k.seed + 5) - 0.5) * 1.2, 0.15, w);
  push(); translate(hx, hy); rotate(hr); inkLine(hand, true, k.seed + 31); pop();
  push(); translate(hx, hy);
  const ax = -6 * Math.cos(hr), ay = -6 * Math.sin(hr);
  inkLine([[ax - 8, ay - 12], [ax - 30 + (110 - hx) * 0.3, ay + 120], [110 - hx, 330 - hy]], false, k.seed + 41);
  inkLine([[ax - 8, ay + 12], [ax - 10 + (150 - hx) * 0.3, ay + 130], [150 - hx, 330 - hy]], false, k.seed + 47);
  pop();

  // flying things (plane, ball) circle the head at play and land on the shoulder at work
  if (FLYING.has(k.el.sym)) {
    const a = T * 0.9 + noise(T * 0.3, k.seed) * 2;
    const fx = lerp(-10 + Math.cos(a) * 170, -95, w), fy = lerp(-235 + Math.sin(a) * 45, 52, w);
    const fr = (k.el.sym === 'ball' ? T * 2 * free : lerp(Math.cos(a + HALF_PI) > 0 ? 0.2 : Math.PI - 0.2, 0.25, w)) + (noise(T, k.seed + 2) - 0.5) * 0.5 * free;
    drawPatch(k.el, fx, fy, fr, lerp(1.2, 1.05, w) * k.pop, w, T);
  }
  // the doll, the shoe, the car: in the playing hand, put down at work
  if (HELD.has(k.el.sym)) {
    drawPatch(k.el, lerp(hx + 14, -95, w), lerp(hy - 78, 52, w), lerp(hr * 0.5, 0.2, w), lerp(1.05, 0.95, w) * k.pop, w, T);
  }

  // the head
  const tilt = lerp(-0.16 + (noise(T * 0.35, k.seed + 1) - 0.5) * 0.3, 0.42 + beat * 0.05, w);
  push(); rotate(tilt);
  inkLine(head, false, k.seed + 3);
  const ex = 62, ey = -122;
  if (w > 0.5) inkLine([[ex - 9, ey], [ex, ey + 4], [ex + 9, ey]], false, k.seed + 61, 1);
  else { noStroke(); fill(...CREAM); circle(ex, ey, 7); noFill(); stroke(...CREAM); }
  // bows are pinned to the back of the head
  if (!FLYING.has(k.el.sym) && !HELD.has(k.el.sym)) {
    const r = lerp(-0.5 + (noise(k.el.seed, T * 0.8) - 0.5) * 1.1, 0.9, w);
    drawPatch(k.el, -58, -150 + lerp(Math.sin(T * 2.2) * 6, 10, w), r, lerp(1.3, 1.1, w) * k.pop, w, T);
  }
  pop();
  pop();
}

// a symbol of childhood, held by the child; it greys while the child works
function drawPatch(el, x, y, r, sc, w, T) {
  push(); translate(x, y); rotate(r); scale(sc);
  renderSym(el, (p) => p, 1, w, T, 2.4);
  pop();
}

// two threads: the boy's loop and the girl's loop, one above the other
function drawTimelines(lt) {
  const box = document.getElementById('info').getBoundingClientRect();
  const x0 = 24, x1 = Math.min(width - 24, 24 + Math.max(260, box.width)), len = x1 - x0;
  textFont('Josefin Sans'); textSize(11); textAlign(LEFT, BOTTOM);
  kidsUp.forEach((k, j) => {
    const y = box.top - 26;
    noFill(); stroke(...CREAM, 110); strokeWeight(1.6);
    inkLine([[x0, y], [x0 + len / 2, y], [x1, y]], false, 71 + j * 9, 1.2);
    if (k.rate > 0) {
      const wx = x0 + len * (k.from / LOOP), f = boilFrame();
      noStroke(); fill(179, 154, 136, 230);
      beginShape();
      for (let i = 0; i <= 12; i++) vertex(lerp(wx, x1, i / 12), y - 4 + (noise(i + j * 50, f) - 0.5) * 3);
      for (let i = 12; i >= 0; i--) vertex(lerp(wx, x1, i / 12), y + 4 + (noise(i + 30 + j * 50, f) - 0.5) * 3);
      endShape(CLOSE);
    }
    noStroke(); fill(...CREAM); circle(x0 + len * (lt / LOOP), y, 8);
    fill(k.working ? color(179, 154, 136) : color(...CREAM, 160));
    text(`${k.kind.toUpperCase()}  ·  ${k.working ? 'WORKING' : 'PLAYING'}  ·  ${fmt(k.rate / 10)} s of 10`, x0, y - 9);
  });
}

// ---------- MAP VIEW: childhood marked on the country, missing where children work ----------
// 100 small pieces of torn paper sit on the country, each with a drawing of childhood (a bow or a paper plane).
// Move the mouse: the pieces of the children who work lift off and are gone. Only an empty cut-out stays.
// The country lies on a tilted plane; the camera angle drifts slowly.
let SOFT = false, view = 'child', slots = [], mapCam = { yaw: 0, tilt: 0.75 };

function makeSlots() {
  const rings = outline ? outline.segs.map((s) => s.r) : [Array.from({ length: 41 }, (_, i) => [Math.cos(i / 40 * TWO_PI) * 0.5, Math.sin(i / 40 * TWO_PI) * 0.5])];
  const ins = (x, y) => { let r0 = false; for (const r of rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > y) !== (r[j][1] > y) && x < ((r[j][0] - r[i][0]) * (y - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) r0 = !r0; return r0; };
  // area of the shape, to size the pieces so they fit
  let hits = 0; for (let i = 0; i < 3000; i++) if (ins(random(-1, 1), random(-1, 1))) hits++;
  const area = Math.max(0.02, hits / 3000 * 4), rad = Math.sqrt(area / 100 / Math.PI) * 0.95;
  const out = []; let tries = 0, minD = rad * 1.5;
  while (out.length < 100 && tries < 60000) {
    tries++; if (tries % 8000 === 0) minD *= 0.8;
    const x = random(-1, 1), z = random(-1, 1);
    if (!ins(x, z) || out.some((s) => Math.hypot(s.x - x, s.z - z) < minD)) continue;
    const base = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * TWO_PI; base.push([Math.cos(a) * random(0.8, 1.15), Math.sin(a) * random(0.8, 1.1)]); }
    out.push({ x, z, r: rad, patch: deform(base, 2, 0.16), rot: random(-0.45, 0.45), rank: random(), girl: out.length % 2 === 1, lift: 0, seed: random(1000), tone: random() });
  }
  slots = out;
}

function slotTargets(c) {
  const t = has(c) ? val(c) : 0, m = has(c) ? (valM(c) ?? t) : 0, f = has(c) ? (valF(c) ?? t) : 0;
  const isGirl = (s) => (who === 'girls' ? true : who === 'boys' ? false : s.girl);
  const groups = [slots.filter((s) => !isGirl(s)), slots.filter(isGirl)];
  groups.forEach((g, gi) => {
    const n = Math.round(((gi ? f : m) / 100) * g.length);
    g.sort((a, b) => a.rank - b.rank).forEach((s, j) => { s.gone = j < n; s.isGirl = !!gi; s.order = n > 1 ? j / (n - 1) : 0; if (!s.el || s.el.girl !== s.isGirl) { s.el = makeSym(pickSym(s.isGirl), s.isGirl); s.pop = 1; s.swapAt = millis() / 1000 + random(4, 14); } });
  });
}

function project(x, z, cx, cy, R) {
  const cy_ = Math.cos(mapCam.yaw), sy = Math.sin(mapCam.yaw);
  const xr = x * cy_ - z * sy, zr = x * sy + z * cy_;
  const depth = zr * Math.sin(mapCam.tilt) * R, f = 3.2 * R / (3.2 * R + depth);
  return [cx + xr * R * f, cy + zr * Math.cos(mapCam.tilt) * R * f, f, depth];
}

function drawMap(c, T, px, py) {
  slotTargets(c);
  mapCam.yaw = Math.sin(T * 0.07) * 0.55 + px * 0.35;
  mapCam.tilt = 0.62 + Math.sin(T * 0.05 + 1) * 0.28 + py * 0.25;
  const left = Math.min(440, width * 0.34), room = width - left;
  const cx = left + room * 0.5, cy = height * 0.55, R = Math.min(room * 0.47, height * 0.5);
  const f = boilFrame();

  // the country: a cream line on the tilted plane
  const drawRing = (o, prog, alpha) => {
    if (!o) return;
    // a darker watercolour wash inside the country, like the stain behind the outlines on the site
    noStroke();
    for (let layer = 0; layer < 5; layer++) {
      fill(58, 59, 50, 34 * alpha * Math.min(1, prog * 1.5));
      const k = 1 + (layer - 2) * 0.012;
      for (const s of o.segs) {
        beginShape();
        for (let i = 0; i < s.r.length; i += 1) {
          const p = project(s.r[i][0] * k, s.r[i][1] * k, cx, cy, R);
          vertex(p[0] + (noise(layer * 10 + i * 0.08, 3) - 0.5) * 14, p[1] + (noise(layer * 10 + i * 0.08, 7) - 0.5) * 14);
        }
        endShape(CLOSE);
      }
    }
    noFill(); stroke(...CREAM, 150 * alpha); strokeWeight(1.3);
    const L = o.total * prog;
    for (const s of o.segs) {
      if (s.start > L) break;
      beginShape();
      for (let i = 0; i < s.r.length; i++) {
        if (s.cum[i] > L - s.start) break;
        const p = project(s.r[i][0], s.r[i][1], cx, cy, R);
        vertex(p[0], p[1]);
      }
      endShape();
    }
  };
  if (oldOutline && oldA > 0) drawRing(oldOutline, 1, 0.6 * oldA);
  drawRing(outline, drawT, 0.85);

  // the pieces of childhood, far ones first
  const list = slots.map((s) => ({ s, p: project(s.x, s.z, cx, cy, R) })).sort((a, b) => b.p[3] - a.p[3]);
  for (const { s, p } of list) {
    const appear = smooth(0.2 + s.rank * 0.5, 0.3 + s.rank * 0.5, drawT);
    if (appear <= 0) continue;
    const want = s.gone && reveal > 0.06 + s.order * 0.6 ? 1 : 0;
    s.lift += (want - s.lift) * (want ? 0.03 : 0.1);
    const toPlane = (pts, k, dy) => pts.map(([u, v]) => {
      const a = s.rot, ux = (u * Math.cos(a) - v * Math.sin(a)) * s.r * k, uz = (u * Math.sin(a) + v * Math.cos(a)) * s.r * k;
      const q = project(s.x + ux, s.z + uz, cx, cy, R);
      return [q[0], q[1] - dy];
    });
    // the empty cut-out that stays where childhood was
    if (s.lift > 0.02) { noFill(); stroke(...CREAM, 170 * Math.min(1, s.lift * 2) * appear); strokeWeight(1.2); inkLine(toPlane(s.patch, 1, 0), true, s.seed, 0); }
    // the piece itself lifts off and fades
    const a = appear * (1 - smooth(0.25, 0.95, s.lift));
    if (a <= 0.01) continue;
    const dy = s.lift * R * 0.35;
    // the pieces stay the same; they only breathe a little: a slow sway and a small float
    const k = 1 / 46, sw = Math.sin(T * 0.5 + s.seed) * 0.08, bob = Math.sin(T * 0.8 + s.seed * 2) * 2.5;
    const toSway = (pts) => pts.map(([u, v]) => [u * Math.cos(sw) - v * Math.sin(sw), u * Math.sin(sw) + v * Math.cos(sw)]);
    SOFT = true;
    renderSym(s.el, (pts) => toPlane(toSway(pts), k, dy + bob), a, 0, T * 0.3, 1.3, true);
    SOFT = false;
  }
}

// ---------- BACKGROUND: dark olive, mottled like a wet wash ----------
function makeBackground() {
  const s = 4, g = createGraphics(Math.ceil(windowWidth / s), Math.ceil(windowHeight / s));
  g.pixelDensity(1); g.loadPixels();
  for (let y = 0; y < g.height; y++) for (let x = 0; x < g.width; x++) {
    const n = noise(x * 0.012, y * 0.012) * 0.7 + noise(x * 0.05 + 40, y * 0.05) * 0.3;
    const k = (n - 0.5) * 34 + (Math.random() - 0.5) * 6;
    const i = 4 * (y * g.width + x);
    g.pixels[i] = 85 + k; g.pixels[i + 1] = 86 + k; g.pixels[i + 2] = 75 + k * 0.9; g.pixels[i + 3] = 255;
  }
  g.updatePixels();
  bg = g;
}
function windowResized() { resizeCanvas(windowWidth, windowHeight); makeBackground(); }

// ---------- CONTROLS ----------
function overUI(e) { return e && e.target && e.target.closest && e.target.closest('.ui'); }
function mousePressed(e) { if (!overUI(e)) closeList(); }
function touchMoved(e) { reveal = Math.min(1, reveal + 0.015); if (!overUI(e)) return false; }
function keyPressed() {
  if (keyCode === ESCAPE) closeList();
  if (keyCode === RIGHT_ARROW || keyCode === DOWN_ARROW) goTo(current + 1);
  if (keyCode === LEFT_ARROW || keyCode === UP_ARROW) goTo(current - 1);
}

// ---------- NUMBERS ----------
const $ = (id) => document.getElementById(id);
function showCountry(c) {
  const g = GEO[c.n];
  $('c-name').textContent = c.n;
  const lon = g ? (g.lon > 180 ? g.lon - 360 : g.lon) : 0;
  $('c-place').textContent = g ? `${Math.abs(g.lat)}°${g.lat >= 0 ? 'N' : 'S'} · ${Math.abs(lon)}°${lon >= 0 ? 'E' : 'W'}` : '';
  $('c-pos').textContent = `${current + 1} / ${order.length}`;
  $('countries-btn').firstChild.textContent = c.n + ' ';
  const flag = mode === 'e' ? c.ex : c.cx;
  $('c-note').textContent = has(c) ? [flag === 'x' ? 'Older data, outside the reference years.' : '', flag === 'y' ? 'Different definition, or only part of the country.' : '', (mode === 'e' ? c.es : c.cs) || ''].filter(Boolean).join(' ') : '';
}
function updateNumbers(c) {
  $('c-place').style.opacity = smooth(0.3, 0.8, drawT);
  if (!has(c)) {
    $('c-rate').textContent = 'no data'; $('c-rate').style.opacity = smooth(0.03, 0.3, reveal);
    $('c-one').textContent = 'No figure in this table. Absence is also information.'; $('c-one').style.opacity = smooth(0.2, 0.5, reveal);
    $('c-stats').style.opacity = 0; $('c-note').style.opacity = 0; return;
  }
  const t = who === 'girls' ? (valF(c) ?? val(c)) : who === 'boys' ? (valM(c) ?? val(c)) : val(c), up = smooth(0.05, 0.6, reveal);
  $('c-rate').textContent = fmt(t * up) + '%';
  $('c-rate').style.opacity = smooth(0.03, 0.18, reveal);
  $('c-one').textContent = `of ${who === 'girls' ? 'girls' : who === 'boys' ? 'boys' : 'children'} work · about 1 in ${Math.max(1, Math.round(100 / Math.max(t, 0.1)))}`;
  $('c-one').style.opacity = smooth(0.5, 0.68, reveal);
  const sx = smooth(0.68, 0.88, reveal);
  $('c-boys').textContent = fmt((valM(c) ?? 0) * sx) + '%'; $('c-girls').textContent = fmt((valF(c) ?? 0) * sx) + '%';
  $('c-stats').style.opacity = smooth(0.66, 0.78, reveal);
  $('c-note').style.opacity = smooth(0.88, 1, reveal);
}

// ---------- THE LIST OF COUNTRIES ----------
function openList() { $('panel').hidden = false; document.body.classList.add('menu'); const li = document.querySelector('#list li.on'); if (li) li.scrollIntoView({ block: 'center' }); }
function closeList() { $('panel').hidden = true; document.body.classList.remove('menu'); }
function renderList() {
  const ul = $('list'); ul.replaceChildren();
  order.forEach((c, k) => {
    const li = document.createElement('li'); li.dataset.i = c.i;
    const n = document.createElement('span'); n.textContent = c.n;
    const bar = document.createElement('i'); bar.style.width = has(c) ? Math.max(1, val(c) * 1.3) + 'px' : '0';
    const v = document.createElement('b'); v.textContent = has(c) ? fmt(val(c)) + '%' : '–';
    li.append(n, bar, v);
    li.onclick = () => { touring = false; $('tour').classList.remove('on'); goTo(k); closeList(); };
    if (order[current] === c) li.classList.add('on');
    ul.appendChild(li);
  });
}
function buildUI() {
  const world = DATA.regions.find((r) => r.n === 'World');
  $('w-rate').textContent = fmt(world.e) + '%';
  $('countries-btn').onclick = () => ($('panel').hidden ? openList() : closeList());
  document.querySelectorAll('[data-mode]').forEach((b) => b.onclick = () => {
    mode = b.dataset.mode;
    document.querySelectorAll('[data-mode]').forEach((x) => x.classList.toggle('on', x === b));
    const keep = order[current]; arrange(); current = order.indexOf(keep); showCountry(keep);
  });
  document.querySelectorAll('[data-sort]').forEach((b) => b.onclick = () => {
    sortBy = b.dataset.sort;
    document.querySelectorAll('[data-sort]').forEach((x) => x.classList.toggle('on', x === b));
    const keep = order[current]; arrange(); current = order.indexOf(keep); showCountry(keep);
  });
  document.querySelectorAll('[data-view]').forEach((b) => b.onclick = () => {
    view = b.dataset.view; drawT = 0; reveal = 0; t0 = millis() / 1000;
    document.querySelectorAll('[data-view]').forEach((x) => x.classList.toggle('on', x === b));
  });
  document.querySelectorAll('[data-who]').forEach((b) => b.onclick = () => {
    who = b.dataset.who; t0 = millis() / 1000;
    document.querySelectorAll('[data-who]').forEach((x) => x.classList.toggle('on', x === b));
  });
  $('prev').onclick = () => goTo(current - 1);
  $('next').onclick = () => goTo(current + 1);
  $('tour').onclick = (e) => { touring = !touring; tourT = 0; e.target.classList.toggle('on', touring); };
}
