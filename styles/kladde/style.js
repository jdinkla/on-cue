// KLADDE: the style of jdinkla.github.io (/css/dinkla-25.css). A hand-drawn
// technical zine: ink on cool paper with faint grain, Excalifont hand,
// highlighter swipes, wobbly borders, pencil shadows. See STYLE.md.

const C = {
  paper: '#FCFCF9', surface: '#FFFFFF', ink: '#17181A', text: '#202225',
  muted: '#4B5563', faint: '#9CA3AF', teal: '#0F766E', pink: '#BE185D',
  hlYellow: '#FFE34D', hlPink: '#FF6BAE', hlTeal: '#00C7B7',
};
const HAND = 'Excalifont', SANS = 'Atkinson Hyperlegible Next', MONO = 'Fragment Mono';
const LEFT_X = 200;
const BRAND = 'Jörn Dinkla';

let grain;

const STYLE = {
  fonts: [HAND, SANS, MONO],
  setup() { grain = makeGrain(); },
  paper() { background(C.paper); image(grain, 0, 0); },
  under(t) { drawHeader(t); },
  over() { drawCounter(); },
};

// ---------------------------------------------------------------- chrome

// Chrome sits inside the format's SAFE margins (all 0 in landscape).
function drawHeader(t) {
  const y0 = SAFE.top;
  push();
  noStroke(); fill(C.ink); textFont(HAND); textSize(40); textAlign(LEFT, BASELINE);
  text(BRAND, LEFT_X, y0 + 70);
  fill(C.pink); text('.', LEFT_X + textWidth(BRAND), y0 + 70);
  const active = (activeScene(t) || {}).nav;
  textFont(SANS); textSize(24);
  let x = W - 200 - SAFE.right;
  // nav items come from the scenes, laid out right to left; no room in portrait
  for (const item of W > H ? SCENES.map((s) => s.nav).filter(Boolean).reverse() : []) {
    const w = textWidth(item);
    x -= w;
    fill(item === active ? C.ink : C.muted);
    text(item, x, y0 + 68);
    if (item === active) markerUnderline(x - 2, y0 + 82, w + 4, 1, C.hlTeal, 4);
    x -= 56;
  }
  pop();
  // the homepage's wavy rule under the header, drawn on at the start
  const pts = [];
  for (let px = 0; px <= W; px += 8) pts.push([px, y0 + 108 + 1.4 * Math.sin((px / 120) * TWO_PI)]);
  roughPath(pts, { p: easeInOut(t / 0.9), amp: 0.3, weight: 2.4, step: 8 });
}

function drawCounter() {
  push(); noStroke(); fill(C.faint); textFont(MONO); textSize(20); textAlign(RIGHT, BASELINE);
  text(`frame ${pad(frame)} / ${TOTAL}`, W - 200 - SAFE.right, H - 35 - SAFE.bottom);
  pop();
}

// ---------------------------------------------------------------- hand-drawn primitives

const BLOB_YELLOW = [[2.8, 6.6], [18, 3.4, 45, 2.2, 71, 3.4], [84, 4, 95, 4.8, 97.6, 6.2], [98.8, 13, 98.4, 22, 97, 29.4], [80, 32.6, 52, 33.8, 27, 32.8], [15, 32.3, 4.6, 31.4, 2.2, 30], [1.2, 23, 1.6, 13.4, 2.8, 6.6]];
const BLOB_PINK = [[2.2, 7.4], [20, 3.8, 48, 2.6, 74, 4], [86, 4.6, 96, 5.4, 97.8, 7], [98.6, 14, 98.2, 23, 96.6, 30], [78, 33, 50, 34, 25, 33], [13, 32.4, 3.8, 31.6, 2.6, 30.2], [1.4, 22.6, 1.4, 14.6, 2.2, 7.4]];
const BLOB_TEAL = [[3, 6.2], [19, 3.6, 46, 2.4, 72, 3.6], [85, 4.2, 95.4, 5, 97.4, 6.6], [98.6, 13.6, 98, 22.6, 96.8, 29.8], [79, 32.8, 51, 34, 26, 33], [14, 32.5, 4.4, 31.6, 2.6, 30.4], [1.6, 22.8, 1.8, 13.6, 3, 6.2]];
const BLOB_NUM = [[14, 2.6], [20.5, 2.1, 25.6, 7.2, 25.4, 14.1], [25.2, 20.9, 20.3, 25.7, 13.6, 25.4], [7.1, 25.1, 2.6, 20.4, 2.8, 13.6], [3, 7.1, 7.8, 3.1, 14, 2.6]];
const HL = { yellow: [C.hlYellow, BLOB_YELLOW], pink: [C.hlPink, BLOB_PINK], teal: [C.hlTeal, BLOB_TEAL] };

// An SVG path of one M and several C segments, scaled from its viewBox into (x, y, w, h).
function svgShape(segs, x, y, w, h, vbW, vbH) {
  const X = (v) => x + (v / vbW) * w, Y = (v) => y + (v / vbH) * h;
  beginShape();
  vertex(X(segs[0][0]), Y(segs[0][1]));
  for (const s of segs.slice(1)) bezierVertex(X(s[0]), Y(s[1]), X(s[2]), Y(s[3]), X(s[4]), Y(s[5]));
  endShape(CLOSE);
}

// Highlighter swipe: the homepage's marker blob, revealed left to right.
function swipe(kind, x, y, w, h, p) {
  if (p <= 0) return;
  const [col, segs] = HL[kind];
  push();
  drawingContext.beginPath();
  drawingContext.rect(x - 4, y - 10, (w + 8) * p, h + 20);
  drawingContext.clip();
  noStroke(); fill(col);
  svgShape(segs, x, y, w, h, 100, 36);
  pop();
}

// Lines "boil" a few times per second, like hand-drawn animation.
const boil = () => Math.floor(frame / 5);

function resample(pts, step) {
  const out = [];
  for (let k = 0; k < pts.length - 1; k++) {
    const [x1, y1] = pts[k], [x2, y2] = pts[k + 1];
    const len = Math.hypot(x2 - x1, y2 - y1) || 1, m = Math.max(1, Math.ceil(len / step));
    for (let i = 0; i < m; i++) out.push([x1 + ((x2 - x1) * i) / m, y1 + ((y2 - y1) * i) / m, -(y2 - y1) / len, (x2 - x1) / len]);
  }
  const last = out[out.length - 1] || [0, 0, 0, 0];
  out.push([...pts[pts.length - 1], last[2], last[3]]);
  return out;
}

// Draw the first `p` of a polyline as a wobbly ink stroke.
function roughPath(pts, { seed = 1, p = 1, amp = 1.3, weight = 3, col = C.ink, step = 10 } = {}) {
  if (p <= 0) return null;
  const dense = resample(pts, step);
  const n = Math.max(2, Math.ceil(dense.length * clamp01(p)));
  const drawn = [];
  push(); noFill(); stroke(col); strokeWeight(weight); strokeJoin(ROUND); strokeCap(ROUND);
  beginShape();
  for (let i = 0; i < n; i++) {
    const [x, y, nx, ny] = dense[i];
    const j = (noise(seed * 7.31 + i * 0.11, boil() * 3.7) - 0.5) * 2 * amp;
    drawn.push([x + nx * j, y + ny * j]);
    vertex(x + nx * j, y + ny * j);
  }
  endShape();
  pop();
  return drawn;
}

function roughCurve(pts, o = {}) {
  const drawn = roughPath(pts, o);
  if (!o.head || !drawn || o.p !== undefined && o.p < 0.9) return;
  const [x2, y2] = drawn[drawn.length - 1], [x1, y1] = drawn[Math.max(0, drawn.length - 3)];
  const a = Math.atan2(y2 - y1, x2 - x1), len = 20;
  for (const s of [-0.5, 0.5]) {
    roughPath([[x2, y2], [x2 - Math.cos(a + s) * len, y2 - Math.sin(a + s) * len]], { ...o, p: 1, step: 6 });
  }
}

// Points on a quadratic curve from (x1,y1) to (x2,y2), bowed sideways by `bend`.
function curvePts(x1, y1, x2, y2, bend) {
  const cx = (x1 + x2) / 2 - (y2 - y1) * bend, cy = (y1 + y2) / 2 + (x2 - x1) * bend, pts = [];
  for (let i = 0; i <= 24; i++) {
    const u = i / 24, v = 1 - u;
    pts.push([v * v * x1 + 2 * v * u * cx + u * u * x2, v * v * y1 + 2 * v * u * cy + u * u * y2]);
  }
  return pts;
}

function roughRect(x, y, w, h, o = {}) {
  const s = o.seed || 1, d = (k) => (noise(s * 3.3, k * 1.7) - 0.5) * 10;
  roughPath([
    [x + d(0), y + d(1)], [x + w + d(2), y + d(3)], [x + w + d(4), y + h + d(5)],
    [x + d(6), y + h + d(7)], [x + d(0), y + d(1)], [x + d(0) + 16, y + d(1) - 1],
  ], o);
}

function shadowed(fn) {
  push();
  const ctx = drawingContext;
  ctx.shadowColor = 'rgba(23, 24, 26, 0.18)';
  ctx.shadowBlur = 14; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 4;
  fn();
  pop();
}

// A white card with a pencil shadow and an ink border drawn on by `p`.
function panel(x, y, w, h, p, seed) {
  if (p <= 0) return;
  push();
  drawingContext.globalAlpha *= clamp01(p * 1.5);
  shadowed(() => { noStroke(); fill(C.surface); rect(x, y, w, h, 10); });
  pop();
  roughRect(x, y, w, h, { seed, p });
}

function markerUnderline(x, y, w, p, col, weight = 10) {
  const pts = [];
  for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([x + u * w, y - 2.4 * Math.sin(u * TWO_PI - 0.5)]); }
  roughPath(pts, { p, col, weight, amp: 0.5 });
}

function dashedLine(x1, y1, x2, y2) {
  push(); stroke('#D1D5DB'); strokeWeight(2); drawingContext.setLineDash([7, 7]); line(x1, y1, x2, y2); pop();
}

function doodleNum(x, y, size, label) {
  push();
  fill(C.hlTeal); stroke(C.ink); strokeWeight(2);
  svgShape(BLOB_NUM, x, y, size, size, 28, 28);
  noStroke(); fill(C.ink); textFont(HAND); textSize(size * 0.5); textAlign(CENTER, CENTER);
  text(label, x + size / 2, y + size / 2 - 2);
  pop();
}

function tape(x, y, a) {
  push(); translate(x, y); rotate(a); rectMode(CENTER);
  noStroke(); fill(255, 227, 77, 115); rect(0, 0, 130, 36);
  stroke(23, 24, 26, 46); strokeWeight(1.5); drawingContext.setLineDash([4, 4]);
  line(-65, -18, -65, 18); line(65, -18, 65, 18);
  pop();
}

// A taped photo card; `inner(x, y, w, h)` draws its picture.
function tapedCard(x, y, w, h, a, inner) {
  push();
  translate(x + w / 2, y + h / 2); rotate(a);
  shadowed(() => { noStroke(); fill(C.surface); rect(-w / 2, -h / 2, w, h); });
  inner(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28);
  roughRect(-w / 2, -h / 2, w, h, { seed: 11, weight: 2.4 });
  tape(-w / 2 + 14, -h / 2 + 6, -0.66);
  tape(w / 2 - 14, -h / 2 + 6, 0.66);
  pop();
}

// ---------------------------------------------------------------- text

function handText(s, x, y, size, col = C.ink) {
  push(); noStroke(); fill(col); textFont(HAND); textSize(size); textAlign(LEFT, BASELINE); text(s, x, y); pop();
}

function sansText(s, x, y, size, col = C.text) {
  push(); noStroke(); fill(col); textFont(SANS); textSize(size); textAlign(LEFT, BASELINE); text(s, x, y); pop();
}

function monoText(s, x, y, size, col = C.ink) {
  push(); noStroke(); fill(col); textFont(MONO); textSize(size); textAlign(LEFT, BASELINE); text(s, x, y); pop();
}

function doodleNote(s, x, y, size, a) {
  push(); translate(x, y); rotate(a); handText(s, 0, 0, size, C.pink); pop();
}

// One line of text made of segments, some of them on a highlighter swipe.
function richLine(segs, x, y, size, font = SANS) {
  push();
  noStroke(); textFont(font); textSize(size); textAlign(LEFT, BASELINE);
  let cx = x;
  for (const s of segs) {
    const w = textWidth(s.s);
    if (s.hl) swipe(s.hl, cx - size * 0.2, y - size * 0.95, w + size * 0.4, size * 1.25, s.p ?? 1);
    fill(s.hl ? C.ink : C.text);
    text(s.s, cx, y);
    cx += w;
  }
  pop();
}

// Typewriter code: show the first `chars` characters; optionally swipe one token.
function drawCode(lines, x, y, chars, hl) {
  push();
  textFont(MONO); textSize(26); textAlign(LEFT, BASELINE); noStroke();
  let left = Math.max(0, chars);
  let caret = chars > 0 && chars < lines.flat().reduce((n, [s]) => n + s.length, 0);
  lines.forEach((tokens, li) => {
    let cx = x;
    const ly = y + li * 44;
    tokens.forEach(([s, col], ti) => {
      if (hl && hl.line === li && hl.token === ti) swipe('yellow', cx - 8, ly - 26, textWidth(s) + 16, 36, hl.p);
      const shown = s.slice(0, left);
      left -= shown.length;
      fill(col); text(shown, cx, ly);
      cx += textWidth(shown);
    });
    // blinking caret where typing has got to (gone once everything is typed)
    if (caret && left === 0) {
      caret = false;
      if (Math.floor(frame / 8) % 2 === 0) { fill(C.teal); rect(cx + 2, ly - 22, 13, 28); }
    }
  });
  pop();
}

// ---------------------------------------------------------------- paper

// Faint fiber grain over the paper, made once.
function makeGrain() {
  const g = createGraphics(W, H);
  g.pixelDensity(1);
  g.loadPixels();
  for (let i = 0; i < g.pixels.length; i += 4) {
    const v = random(255);
    g.pixels[i] = g.pixels[i + 1] = g.pixels[i + 2] = v;
    g.pixels[i + 3] = 13;
  }
  g.updatePixels();
  return g;
}

