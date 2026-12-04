// Video engine: frame-driven playback, narration timeline, word anchors, reveals.
// Topic- and style-agnostic. engine/index.html loads, in this order:
//   p5, this file, styles/<style>/style.js, videos/<video>/scenes.js
//
// Contract
//   style.js  defines STYLE = { fonts: [family, ...], setup(), paper(), under(t), over(t) }
//             plus whatever drawing primitives its scenes use.
//   scenes.js defines SCENES = [{ id, nav, draw(l, scene) }, ...], one per
//             narration cue, in script order.
//
// Time comes only from `frame`, which render.py sets via renderFrame(n).
// Never use millis(): a slow render must not make the video stutter.
//
// Audio first: out/<video>/timeline.json (written by narrate.py) says when
// each cue starts and when each word is spoken. Scenes start at their cue;
// animations inside a scene are anchored to spoken words via said().
//
// Format: ?format= (from script.yaml's `format:`, passed by render.py) sets
// W x H before style.js and scenes.js load, so both can lay out from W, H
// and SAFE. Keep studio.py's FORMATS in step.

const PARAMS = new URLSearchParams(location.search);
const FORMATS = {
  landscape: { W: 1920, H: 1080, SAFE: { top: 0, right: 0, bottom: 0, left: 0 } },
  // YouTube Shorts. SAFE: margins its overlays cover (search bar on top, the
  // button column on the right, channel and title at the bottom); rough
  // values from common guidance, not measured.
  short: { W: 1080, H: 1920, SAFE: { top: 160, right: 140, bottom: 420, left: 60 } },
};
const FORMAT = PARAMS.get('format') || 'landscape';
if (!FORMATS[FORMAT]) throw new Error(`unknown ?format=${FORMAT}`);
const { W, H, SAFE } = FORMATS[FORMAT];
const FPS = 30;
let SECONDS = 0, TOTAL = 0;  // set from timeline.json
let TIMELINE = null;

const VIDEO = PARAMS.get('video');
const RENDER = PARAMS.has('render');
let frame = 0;
let playing = !RENDER;

// ---------------------------------------------------------------- page API

window.ready = false;
window.loadError = null;
window.renderFrame = (n) => { frame = n; redraw(); };
window.grab = () => document.querySelector('canvas').toDataURL('image/png');
window.saidMisses = () => [...warned];  // render.py fails on these

function setup() {
  pixelDensity(1);
  createCanvas(W, H);
  frameRate(FPS);
  noiseSeed(8);
  randomSeed(8);
  STYLE.setup();
  noLoop();
  const timeline = fetch(`../out/${VIDEO}/timeline.json`).then((r) => {
    if (!r.ok) throw new Error(`out/${VIDEO}/timeline.json: HTTP ${r.status} (run narrate.py or just restore first)`);
    return r.json();
  });
  Promise.all([timeline, ...STYLE.fonts.map((f) => document.fonts.load(`40px "${f}"`))])
    .then(([tl]) => {
      applyTimeline(tl);
      setupScrubber();
      window.ready = true;
      if (playing) loop(); else redraw();
    })
    .catch((e) => { window.loadError = String(e); console.error(e); });
}

function draw() {
  STYLE.paper();
  if (!TIMELINE) return;
  const t = frame / FPS;
  STYLE.under(t);
  for (const s of SCENES) {
    if (t < s.start || t >= s.end) continue;
    push();
    if (s.end < SECONDS) drawingContext.globalAlpha = clamp01((s.end - t) / 0.4);
    s.draw(t - s.start, s);
    pop();
  }
  STYLE.over(t);
  if (playing) {
    frame = (frame + 1) % TOTAL;
    syncScrubber();
  }
}

const activeScene = (t) => SCENES.find((s) => t >= s.start && t < s.end) || null;

// ---------------------------------------------------------------- timeline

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
  window.MOVIE = { W, H, FPS, TOTAL, FORMAT };
}

const norm = (w) => w.toLowerCase().replace(/[^a-z0-9]/g, '');
const warned = new Set();

// Scene-local time at which `word` (its nth occurrence) is spoken in the scene's cue.
// Matches Whisper's spelling ("P5", "FFmpeg", "30"), ignoring case and punctuation.
// A miss returns 0 (the reveal shows at scene start) and makes render.py exit non-zero.
function said(scene, word, nth = 0) {
  const hit = scene.cue.words.filter((w) => norm(w.word) === norm(word))[nth];
  if (hit) return hit.start_s - scene.start;
  const msg = `cue "${scene.id}" has no spoken word "${word}" (#${nth})`;
  if (!warned.has(msg)) { warned.add(msg); console.warn(msg); }
  return 0;
}

// ---------------------------------------------------------------- helpers

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 4);
const easeInOut = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const at = (l, start, dur = 0.7) => easeOut((l - start) / dur);
const pad = (n) => String(n).padStart(4, '0');

// Reveal: fade in while rising 14px (the homepage hero animation of jdinkla.github.io).
function fadeUp(p, fn) {
  if (p <= 0) return;
  push();
  drawingContext.globalAlpha *= p;
  translate(0, 14 * (1 - p));
  fn();
  pop();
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
