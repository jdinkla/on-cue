// movie2 — a short how-to, drawn in the KLADDE style of jdinkla.github.io
// (ink on cool paper, Excalifont hand, highlighter swipes, wobbly borders).
//
// Time comes only from `frame`, which render.py sets via renderFrame(n).
// Never use millis(): a slow render must not make the video stutter.
//
// Audio first: timeline.json (written by narrate.py) says when each cue of the
// narration starts and when each word is spoken. Scenes start at their cue;
// animations inside a scene are anchored to spoken words via said().

const W = 1920, H = 1080, FPS = 30;
let SECONDS = 0, TOTAL = 0;  // set from timeline.json
let TIMELINE = null;

const C = {
  paper: '#FCFCF9', surface: '#FFFFFF', ink: '#17181A', text: '#202225',
  muted: '#4B5563', faint: '#9CA3AF', teal: '#0F766E', pink: '#BE185D',
  hlYellow: '#FFE34D', hlPink: '#FF6BAE', hlTeal: '#00C7B7',
};
const HAND = 'Excalifont', SANS = 'Atkinson Hyperlegible Next', MONO = 'Fragment Mono';
const LEFT_X = 200;

const RENDER = new URLSearchParams(location.search).has('render');
let frame = 0;
let playing = !RENDER;
let grain;

// ---------------------------------------------------------------- page API

window.ready = false;
window.loadError = null;
window.renderFrame = (n) => { frame = n; redraw(); };
window.grab = () => document.querySelector('canvas').toDataURL('image/png');

function setup() {
  pixelDensity(1);
  createCanvas(W, H);
  frameRate(FPS);
  noiseSeed(8);
  randomSeed(8);
  grain = makeGrain();
  noLoop();
  const timeline = fetch('timeline.json').then((r) => {
    if (!r.ok) throw new Error(`timeline.json: HTTP ${r.status} (run narrate.py first)`);
    return r.json();
  });
  Promise.all([timeline, ...[HAND, SANS, MONO].map((f) => document.fonts.load(`40px "${f}"`))])
    .then(([tl]) => {
      applyTimeline(tl);
      setupScrubber();
      window.ready = true;
      if (playing) loop(); else redraw();
    })
    .catch((e) => { window.loadError = String(e); console.error(e); });
}

function draw() {
  background(C.paper);
  image(grain, 0, 0);
  if (!TIMELINE) return;
  const t = frame / FPS;
  drawHeader(t);
  for (const s of SCENES) {
    if (t < s.start || t >= s.end) continue;
    push();
    if (s.end < SECONDS) drawingContext.globalAlpha = clamp01((s.end - t) / 0.4);
    s.draw(t - s.start, s);
    pop();
  }
  drawCounter();
  if (playing) {
    frame = (frame + 1) % TOTAL;
    syncScrubber();
  }
}

// ---------------------------------------------------------------- timeline

// One scene per narration cue, in script order; start/end come from timeline.json.
const SCENES = [
  { id: 'title', nav: null, draw: sceneTitle },
  { id: 'frames', nav: 'frames', draw: sceneFrames },
  { id: 'pipeline', nav: 'pipeline', draw: scenePipeline },
  { id: 'code', nav: 'code', draw: sceneCode },
  { id: 'loop', nav: 'loop', draw: sceneLoop },
  { id: 'outro', nav: null, draw: sceneOutro },
];

function applyTimeline(tl) {
  TIMELINE = tl;
  SECONDS = tl.total_s;
  TOTAL = Math.ceil(SECONDS * FPS);
  const cueOf = (id) => {
    const cue = tl.cues.find((c) => c.id === id);
    if (!cue) throw new Error(`timeline.json has no cue "${id}"`);
    return cue;
  };
  SCENES.forEach((s, i) => {
    s.cue = cueOf(s.id);
    s.start = i === 0 ? 0 : s.cue.start_s;
    s.end = i + 1 < SCENES.length ? cueOf(SCENES[i + 1].id).start_s : SECONDS;
  });
  window.MOVIE = { W, H, FPS, TOTAL };
}

const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const warned = new Set();

// Scene-local time at which `word` (its nth occurrence) is spoken in the scene's cue.
// Matches Whisper's spelling ("P5", "FFmpeg", "30"), ignoring case and punctuation.
function said(scene, word, nth = 0) {
  const hit = scene.cue.words.filter((w) => norm(w.word) === norm(word))[nth];
  if (hit) return hit.start_s - scene.start;
  const msg = `cue "${scene.id}" has no spoken word "${word}" (#${nth})`;
  if (!warned.has(msg)) { warned.add(msg); console.warn(msg); }
  return 0;
}

function sceneTitle(l, s) {
  fadeUp(at(l, 0.05), () => handText('Making videos', LEFT_X, 400, 150));
  fadeUp(at(l, said(s, 'with') - 0.2), () => richLine([
    { s: 'with ' },
    { s: 'Opus 5.5', hl: 'yellow', p: at(l, said(s, 'opus'), 0.6) },
    { s: ', ' },
    { s: 'Python', hl: 'pink', p: at(l, said(s, 'python'), 0.5) },
    { s: ' & ' },
    { s: 'p5.js', hl: 'teal', p: at(l, said(s, 'p5'), 0.5) },
  ], LEFT_X, 520, 66));
  fadeUp(at(l, 2.4), () => {
    dashedLine(LEFT_X, 610, 1040, 610);
    sansText('A short how-to — and this video', LEFT_X, 690, 38, C.muted);
    sansText('was made exactly that way.', LEFT_X, 742, 38, C.muted);
  });
  // the taped "photo" is a live p5 sketch, like the portrait on the homepage
  fadeUp(at(l, 0.6), () => tapedCard(1320, 330, 400, 380, -0.03, frame / FPS));
  const note = said(s, 'p5') - 0.1;
  fadeUp(at(l, note), () => {
    doodleNote('this is a p5.js sketch', 1170, 262, 34, -0.06);
    roughCurve(curvePts(1440, 254, 1530, 308, -0.35), { seed: 3, p: at(l, note + 0.2, 0.6), col: C.pink, weight: 2.6, head: true });
  });
}

function sceneFrames(l, s) {
  fadeUp(at(l, 0.05), () => {
    handText('A video is just frames.', LEFT_X, 250, 104);
    textFont(HAND); textSize(104);
    const x0 = LEFT_X + textWidth('A video is just '), w = textWidth('frames');
    markerUnderline(x0, 272, w, at(l, said(s, 'frames'), 0.5), C.hlTeal);
  });
  const shown = [0, 1, 2, 3, null, TOTAL - 2, TOTAL - 1];
  const cw = 200, ch = 150, gap = 30, t0 = said(s, 'frames') + 0.2;
  shown.forEach((n, i) => {
    const x = LEFT_X + i * (cw + gap), y = 360;
    fadeUp(at(l, t0 + i * 0.1, 0.5), () => {
      if (n === null) { handText('…', x + cw / 2 - 30, y + 95, 90); return; }
      push();
      translate(x + cw / 2, y + ch / 2);
      rotate((i % 2 ? 1 : -1) * 0.025);
      shadowed(() => { noStroke(); fill(C.surface); rect(-cw / 2, -ch / 2, cw, ch); });
      miniArt(-cw / 2 + 8, -ch / 2 + 8, cw - 16, ch - 16, n / FPS);
      roughRect(-cw / 2, -ch / 2, cw, ch, { seed: 20 + i, weight: 2.2 });
      pop();
      monoText(`#${n}`, x + 6, y + ch + 46, 24, C.muted);
    });
  });
  fadeUp(at(l, said(s, '30') - 0.1, 0.5), () => richLine([
    { s: `${FPS} fps × ${SECONDS.toFixed(1)} s ≈ ` },
    { s: `${TOTAL} frames`, hl: 'yellow', p: at(l, said(s, 'second'), 0.5) },
  ], LEFT_X, 680, 56));
  fadeUp(at(l, said(s, 'every'), 0.5), () => sansText('Draw each one, save it as a PNG, glue them together.', LEFT_X, 760, 38, C.muted));
  fadeUp(at(l, said(s, 'every') + 0.2, 0.5), () => {
    doodleNote("you're watching frame", LEFT_X, 900, 40, 0);
    textFont(HAND); textSize(40);
    monoText(pad(frame), LEFT_X + textWidth("you're watching frame") + 24, 904, 64, C.ink);
  });
}

function scenePipeline(l, s) {
  fadeUp(at(l, 0.05), () => handText('The pipeline', LEFT_X, 250, 104));
  const boxes = [
    { title: 'p5.js', word: 'p5', lines: ['draws frame n', `at time t = n / ${FPS}`] },
    { title: 'Python', word: 'python', lines: ['Playwright steps a', 'headless Chromium and', 'grabs each canvas'] },
    { title: 'ffmpeg', word: 'ffmpeg', lines: ['turns the stream', 'of PNGs into an', 'H.264 MP4'] },
  ];
  const y = 360, w = 430, h = 320, gap = 115;
  const starts = boxes.map((b) => Math.max(0.3, said(s, b.word) - 0.2));
  boxes.forEach((b, k) => {
    const x = LEFT_X + k * (w + gap), t0 = starts[k];
    panel(x, y, w, h, easeInOut((l - t0) / 0.7), 40 + k);
    fadeUp(at(l, t0 + 0.35), () => {
      doodleNum(x + 28, y + 30, 60, String(k + 1));
      handText(b.title, x + 108, y + 76, 50);
      b.lines.forEach((line, i) => sansText(line, x + 32, y + 160 + i * 46, 32, C.muted));
    });
    if (k < 2) {
      // the arrow is drawn just before the next box appears
      const ax = x + w + 14, bx = x + w + gap - 14, ay = y + h / 2;
      roughCurve(curvePts(ax, ay, bx, ay, 0.22), { seed: 50 + k, p: easeInOut((l - starts[k + 1] + 0.5) / 0.4), weight: 3, head: true });
    }
  });
  // frames travelling down the pipe while "glues the images" is spoken
  const laneY = 790, xa = LEFT_X + w / 2, xb = LEFT_X + 2 * (w + gap) + w / 2;
  const glue = said(s, 'glues');
  fadeUp(at(l, glue - 0.4, 0.4), () => {
    dashedLine(xa, laneY, xb, laneY);
    monoText('frame n', xa - 50, laneY + 70, 22, C.muted);
    monoText('PNG bytes', xa + w + gap - 60, laneY + 70, 22, C.muted);
  });
  for (let i = 0; i < 4; i++) {
    const u = easeInOut((l - glue - i * 0.25) / 1.3);
    if (u <= 0 || u >= 1) continue;
    const x = lerp(xa, xb, u);
    push();
    drawingContext.globalAlpha *= Math.min(1, u * 8, (1 - u) * 8);
    shadowed(() => { noStroke(); fill(C.surface); rect(x - 40, laneY - 30, 80, 60); });
    miniArt(x - 36, laneY - 26, 72, 52, (frame - i * 9) / FPS);
    roughRect(x - 40, laneY - 30, 80, 60, { seed: 70 + i, weight: 2 });
    pop();
  }
  const mp4 = said(s, 'mp4') - 0.2;
  fadeUp(at(l, mp4, 0.4), () => {
    const x = xb - 90;
    push(); noStroke(); fill(C.ink); textFont(MONO); textSize(30);
    swipe('teal', x - 14, laneY - 30, textWidth('movie.mp4') + 28, 50, at(l, mp4 + 0.1, 0.4));
    text('movie.mp4', x, laneY + 10);
    pop();
  });
}

const CODE_JS = [
  [['// render.py calls this once per frame', C.faint]],
  [['window', C.ink], ['.renderFrame = (n) ', C.ink], ['=', C.teal], ['>', C.teal], [' {', C.ink]],
  [['  frame = n;', C.ink]],
  [['  redraw', C.ink], ['();', C.ink]],
  [['};', C.ink]],
  [['// in draw(): time comes from the frame', C.faint]],
  [['const', C.teal], [' t = ', C.ink], ['frame / FPS', C.ink], [';', C.ink]],
];
const codePy = () => [
  [['# Playwright + headless Chromium', C.faint]],
  [['for', C.teal], [' n ', C.ink], ['in', C.teal], [` range(${TOTAL}):`, C.ink]],
  [['    page.evaluate(', C.ink], ['f"renderFrame({n})"', C.pink], [')', C.ink]],
  [['    png = grab(page)', C.ink]],
  [['    ffmpeg.stdin.write(png)', C.ink]],
];

function sceneCode(l, s) {
  fadeUp(at(l, 0.05), () => handText('The trick: time is a frame number', LEFT_X, 240, 92));
  const y = 320, h = 430;
  const cards = [
    { x: LEFT_X, w: 740, name: 'sketch.js', code: CODE_JS, t0: 0.4 },
    { x: 1000, w: 720, name: 'render.py', code: codePy(), t0: 1.2 },
  ];
  for (const c of cards) {
    fadeUp(at(l, c.t0 - 0.2), () => {
      panel(c.x, y, c.w, h, 1, c.x);
      monoText(c.name, c.x + 32, y + 52, 22, C.muted);
      dashedLine(c.x + 24, y + 76, c.x + c.w - 24, y + 76);
      const hl = c.code === CODE_JS ? { line: 6, token: 2, p: at(l, said(s, 'never'), 0.5) } : null;
      drawCode(c.code, c.x + 32, y + 128, Math.floor((l - c.t0) * 70), hl);
    });
  }
  const slow = said(s, 'slow');
  fadeUp(at(l, slow, 0.5), () => {
    doodleNote("deterministic: a slow render can't make the video stutter", LEFT_X + 20, 860, 36, -0.015);
    roughCurve(curvePts(LEFT_X + 330, 820, LEFT_X + 300, 718, 0.3), { seed: 9, p: at(l, slow + 0.2, 0.6), col: C.pink, weight: 2.6, head: true });
  });
}

function sceneLoop(l, s) {
  fadeUp(at(l, 0.05), () => richLine([
    { s: 'Opus 5.5', hl: 'yellow', p: at(l, 0.3, 0.5) },
    { s: ' in the loop' },
  ], LEFT_X, 250, 92, HAND));
  fadeUp(at(l, 0.4), () => {
    ['Opus writes the sketch', 'and render.py, renders,', 'then looks at sampled', 'stills as images.']
      .forEach((line, i) => sansText(line, LEFT_X, 420 + i * 52, 38, C.text));
  });
  fadeUp(at(l, said(s, 'judge') - 0.1, 0.5), () => doodleNote('you still judge the motion', LEFT_X, 720, 40, -0.04));

  const cx = 1290, cy = 640, rx = 300, ry = 215;
  const nodes = ['write code', 'render', 'look at stills', 'fix'];
  // node k appears on its word; "render" and "fix" fall between the spoken ones
  const appear = [said(s, 'writes'), said(s, 'code'), said(s, 'checks'), said(s, 'stills') + 0.3];
  const ang = (k) => -HALF_PI + k * HALF_PI;
  nodes.forEach((_, k) => {
    const a0 = ang(k) + 0.42, a1 = ang(k + 1) - 0.42, pts = [];
    for (let i = 0; i <= 20; i++) { const a = lerp(a0, a1, i / 20); pts.push([cx + cos(a) * rx, cy + sin(a) * ry]); }
    roughCurve(pts, { seed: 80 + k, p: easeInOut((l - appear[k] - 0.25) / 0.35), weight: 3, head: true });
  });
  nodes.forEach((label, k) => {
    fadeUp(at(l, appear[k], 0.5), () => {
      const x = cx + cos(ang(k)) * rx, y = cy + sin(ang(k)) * ry;
      textFont(HAND); textSize(38);
      const w = textWidth(label) + 56;
      panel(x - w / 2, y - 42, w, 84, 1, 90 + k);
      push(); noStroke(); fill(C.ink); textAlign(CENTER, BASELINE); text(label, x, y + 12); pop();
    });
  });
  const round = appear[3] + 0.6;
  if (l > round) {
    const a = ang(0) + 0.42 + (l - round) * 1.9;
    push(); fill(C.hlTeal); stroke(C.ink); strokeWeight(2);
    svgShape(BLOB_NUM, cx + cos(a) * rx - 15, cy + sin(a) * ry - 15, 30, 30, 28, 28);
    pop();
  }
}

function sceneOutro(l, s) {
  fadeUp(at(l, 0.05), () => {
    handText('Made exactly this way.', LEFT_X, 380, 132);
    textFont(HAND); textSize(132);
    markerUnderline(LEFT_X + textWidth('Made exactly '), 404, textWidth('this way'), at(l, said(s, 'this'), 0.6), C.hlPink);
  });
  fadeUp(at(l, 0.6), () => {
    textFont(MONO); textSize(42);
    const w = textWidth('uv run narrate.py') + 80;
    push(); noStroke(); fill(C.hlYellow); rect(LEFT_X, 470, w, 150, 14); pop();
    roughRect(LEFT_X, 470, w, 150, { seed: 99, weight: 3 });
    monoText('uv run narrate.py', LEFT_X + 40, 530, 42, C.ink);
    monoText('uv run render.py', LEFT_X + 40, 590, 42, C.ink);
  });
  fadeUp(at(l, 0.9), () => sansText('jdinkla.github.io', LEFT_X, 720, 44, C.teal));
  // colophon stamp, as on the homepage
  const p = at(l, said(s, 'way'), 0.5);
  if (p > 0) {
    push();
    drawingContext.globalAlpha *= p;
    translate(1430, 640); rotate(-0.06); scale(1.25 - 0.25 * p);
    roughRect(-290, -95, 580, 190, { seed: 7, col: C.pink, weight: 3 });
    roughRect(-278, -83, 556, 166, { seed: 8, col: C.pink, weight: 1.6 });
    noStroke(); fill(C.pink); textFont(HAND); textAlign(CENTER, BASELINE);
    textSize(30); text('made with', 0, -24);
    textSize(38); text('Opus 5.5 · p5.js · Python', 0, 36);
    pop();
  }
}

// ---------------------------------------------------------------- chrome

function drawHeader(t) {
  push();
  noStroke(); fill(C.ink); textFont(HAND); textSize(40); textAlign(LEFT, BASELINE);
  text('Jörn Dinkla', LEFT_X, 70);
  fill(C.pink); text('.', LEFT_X + textWidth('Jörn Dinkla'), 70);
  const active = (SCENES.find((s) => t >= s.start && t < s.end) || {}).nav;
  textFont(SANS); textSize(24);
  let x = 1720;
  for (const item of ['loop', 'code', 'pipeline', 'frames']) {
    const w = textWidth(item);
    x -= w;
    fill(item === active ? C.ink : C.muted);
    text(item, x, 68);
    if (item === active) markerUnderline(x - 2, 82, w + 4, 1, C.hlTeal, 4);
    x -= 56;
  }
  pop();
  // the homepage's wavy rule under the header, drawn on at the start
  const pts = [];
  for (let px = 0; px <= W; px += 8) pts.push([px, 108 + 1.4 * Math.sin((px / 120) * TWO_PI)]);
  roughPath(pts, { p: easeInOut(t / 0.9), amp: 0.3, weight: 2.4, step: 8 });
}

function drawCounter() {
  push(); noStroke(); fill(C.faint); textFont(MONO); textSize(20); textAlign(RIGHT, BASELINE);
  text(`frame ${pad(frame)} / ${TOTAL}`, 1720, 1045);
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

function tapedCard(x, y, w, h, a, tt) {
  push();
  translate(x + w / 2, y + h / 2); rotate(a);
  shadowed(() => { noStroke(); fill(C.surface); rect(-w / 2, -h / 2, w, h); });
  miniArt(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, tt);
  roughRect(-w / 2, -h / 2, w, h, { seed: 11, weight: 2.4 });
  tape(-w / 2 + 14, -h / 2 + 6, -0.66);
  tape(w / 2 - 14, -h / 2 + 6, 0.66);
  pop();
}

// The little "p5.js sketch" shown inside cards: three orbiting dots over a wave.
function miniArt(x, y, w, h, tt) {
  const s = Math.min(w, h), sw = Math.max(1.2, s * 0.012);
  push();
  drawingContext.beginPath(); drawingContext.rect(x, y, w, h); drawingContext.clip();
  noStroke(); fill('#F7F7F2'); rect(x, y, w, h);
  noFill(); stroke(C.ink); strokeWeight(sw);
  beginShape();
  for (let i = 0; i <= 48; i++) {
    const u = i / 48;
    vertex(x + u * w, y + h * 0.84 + Math.sin(u * TWO_PI * 1.5 - tt * 3) * h * 0.06);
  }
  endShape();
  const cols = [C.hlTeal, C.hlPink, C.hlYellow];
  for (let k = 0; k < 3; k++) {
    const a = tt * 1.6 + (k * TWO_PI) / 3;
    fill(cols[k]); stroke(C.ink); strokeWeight(sw);
    circle(x + w / 2 + Math.cos(a) * s * 0.3, y + h * 0.44 + Math.sin(a) * s * 0.22, s * 0.2);
  }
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

// ---------------------------------------------------------------- helpers

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 4);
const easeInOut = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const at = (l, start, dur = 0.7) => easeOut((l - start) / dur);
const pad = (n) => String(n).padStart(4, '0');

// The homepage's reveal: fade in while rising 14px.
function fadeUp(p, fn) {
  if (p <= 0) return;
  push();
  drawingContext.globalAlpha *= p;
  translate(0, 14 * (1 - p));
  fn();
  pop();
}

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

// ---------------------------------------------------------------- preview scrubber

function setupScrubber() {
  const el = document.getElementById('scrub');
  if (RENDER) { el.style.display = 'none'; return; }
  el.max = TOTAL - 1;
  el.addEventListener('input', () => { playing = false; noLoop(); frame = +el.value; redraw(); });
  window.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    playing = !playing;
    if (playing) loop(); else noLoop();
  });
}

function syncScrubber() {
  const el = document.getElementById('scrub');
  if (el) el.value = frame;
}
