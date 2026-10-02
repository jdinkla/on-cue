// go-and-see: a ~60 s trailer for the walk https://jdinkla.github.io/go-and-see/
// Style: gemba. One scene per cue in script.yaml; reveals are anchored to
// spoken words with said(scene, word), using Whisper's spelling ("1950",
// "Taichi", "Ono"). Each scene sets its `era`: the paper of the site's pages.

// One scene per narration cue, in script order; start/end come from timeline.json.
const SCENES = [
  { id: 'circle', era: 'concrete', nav: 'Prologue — the chalk circle', draw: sceneCircle },
  { id: 'gemba', era: 'warm', nav: 'The actual place', draw: sceneGemba },
  { id: 'dashboard', era: 'cool', nav: 'The floor dissolves', draw: sceneDashboard },
  { id: 'layers', era: 'cool', nav: 'The new gemba', draw: sceneLayers },
  { id: 'everywhere', era: 'concrete', nav: 'Everywhere', draw: sceneEverywhere },
  { id: 'invite', era: 'warm', nav: 'Go and see', draw: sceneInvite },
];

// ---------------------------------------------------------------- scenes

function sceneCircle(l, s) {
  fadeUp(at(l, 0.1), () => kicker('Prologue · told as parable', CX, 220, 20, P.muted, { align: CENTER }));
  const cy = 520, r = 210;
  // where and who, either side of the circle
  fadeUp(at(l, said(s, 'around') - 0.1), () => {
    displayText('1950', LEFT_X, 500, 96);
    kicker('Toyota City, about', LEFT_X, 420, 18);
  });
  fadeUp(at(l, said(s, 'taichi') - 0.2), () => {
    displayText('Taiichi Ohno', RIGHT_X, 500, 72, P.ink, { align: RIGHT });
    kicker('draws a circle', RIGHT_X, 420, 18, P.muted, { align: RIGHT });
  });
  const ch = said(s, 'chalk') - 0.3;
  chalkCircle(CX, cy, r, easeInOut((l - ch) / 1.6));
  // the manager, standing in it
  const mg = said(s, 'manager');
  fadeUp(at(l, mg - 0.2, 0.5), () => {
    push(); noStroke(); fill(C.tape); circle(CX, cy, 34); pop();
  });
  fadeUp(at(l, mg + 0.1), () => displayText('The chalk circle', CX, 860, 96, P.ink, { align: CENTER }));
  fadeUp(at(l, said(s, 'stand') - 0.1), () => italicText('“Stand there. Watch.”', CX, 950, 44, P.ink, { align: CENTER }));
}

function sceneGemba(l, s) {
  fadeUp(at(l, 0.1), () => paragraph('What is really happening lives in one place: where the work happens.',
    CX, 290, 900, 40, { align: CENTER }));
  const jp = said(s, 'japanese'), ac = said(s, 'actual');
  fadeUp(at(l, jp - 0.1), () => kicker('the Japanese word', CX, 460, 20, P.muted, { align: CENTER }));
  const size = 240, word = 'GEMBA', gw = spacedWidth(word, size, DISPLAY, 0.05);
  // the tape goes down before the word lands on it, as under "SEE" on the site
  tapeUnderline(CX - gw / 2, 700, gw, at(l, ac - 0.3, 0.6), 22);
  fadeUp(at(l, jp + 0.6), () => displayText(word, CX, 690, size, P.ink, { align: CENTER }));
  fadeUp(at(l, ac - 0.1), () => kicker('the actual place', CX, 790, 24, P.ink, { align: CENTER }));
  // ...and it does not survive the trip into a report
  const tr = said(s, 'trip'), rp = said(s, 'report');
  const ax = CX + gw / 2 + 50, rx = 1450, ry = 520;
  roughArrow(ax, 610, rx - 20, ry + 80, easeInOut((l - tr + 0.2) / 0.5));
  fadeUp(at(l, rp - 0.3), () => {
    push(); fill(P.surface); stroke(P.rule); strokeWeight(1.5); rect(rx, ry, 230, 170, 4); pop();
    kicker('Report', rx + 22, ry + 38, 16);
    push(); noStroke(); fill(P.rule);
    for (let i = 0; i < 4; i++) rect(rx + 22, ry + 64 + i * 22, [170, 140, 180, 90][i], 8);
    pop();
  });
  fadeUp(at(l, rp + 0.3, 0.5), () => kicker('the details stay behind', rx, ry + 220, 16, C.andon));
}

const TILES = [
  ['AI adoption', '84%', 'up from 76%'],
  ['Throughput', '+40%', 'vs. last quarter'],
  ['AI-assisted PRs', '61%', 'of all merges'],
  ['Avg. cycle time', '−18%', 'improving'],
];

function sceneDashboard(l, s) {
  fadeUp(at(l, 0.1), () => {
    badge('transfer', 'Station 4 · 1990 to yesterday', LEFT_X, 220, 16);
    displayText('The floor dissolves', LEFT_X, 340, 104);
  });
  // the dashboard: true numbers, from the site's toy
  const db = said(s, 'dashboards') - 0.3, tw = 330, gap = (RIGHT_X - LEFT_X - 4 * tw) / 3;
  TILES.forEach(([label, value, delta], i) => {
    fadeUp(at(l, db + i * 0.15, 0.5), () => {
      push();
      drawingContext.globalAlpha *= 1 - 0.55 * at(l, said(s, 'none'), 0.8);
      dashTile(LEFT_X + i * (tw + gap), 430, tw, 200, label, value, delta);
      pop();
    });
  });
  const ev = said(s, 'every');
  fadeUp(at(l, ev - 0.1), () => kicker('every number is true', LEFT_X, 700, 20, C.up));
  const nn = said(s, 'none');
  fadeUp(at(l, nn - 0.1), () => {
    italicText('…and none of them is the work.', LEFT_X, 820, 64);
    const w = spacedWidth('the work', 64, ITALIC);
    tapeUnderline(LEFT_X + spacedWidth('…and none of them is ', 64, ITALIC), 836, w, at(l, said(s, 'work', 1) - 0.1, 0.5), 10);
  });
}

const LAYERS = [
  { word: 'transcript', name: 'The transcript', what: 'the agent session, prompt by prompt', walk: 'read five transcripts a week' },
  { word: 'harness', name: 'The harness', what: 'everything that shapes the agent', walk: 'trace one rule through five transcripts' },
  { word: 'flow', name: 'The flow', what: 'intent to running software', walk: 'follow one feature; time where it waited' },
];

function sceneLayers(l, s) {
  fadeUp(at(l, 0.1), () => badge('transfer', 'Station 5 · the new gemba', LEFT_X, 220, 16));
  fadeUp(at(l, said(s, 'split') - 0.2), () => displayText('Three layers', LEFT_X, 340, 104));
  const walk = said(s, 'walk');
  LAYERS.forEach((ly, i) => {
    const y = 420 + i * 170, t0 = said(s, ly.word) - 0.2;
    fadeUp(at(l, t0, 0.6), () => {
      push(); fill(P.surface); stroke(P.rule); strokeWeight(1.5); rect(LEFT_X, y, RIGHT_X - LEFT_X, 140, 6); pop();
      kicker(`Layer ${i + 1}`, LEFT_X + 36, y + 52, 16);
      displayText(ly.name, LEFT_X + 36, y + 108, 52);
      italicText(ly.what, LEFT_X + 430, y + 88, 30, P.muted);
    });
    // each layer gets its own walk, on "walk"
    fadeUp(at(l, walk - 0.3 + i * 0.2, 0.5), () => {
      kicker('the walk', 1150, y + 52, 15, P.muted);
      bodyText(ly.walk, 1150, y + 96, 25, P.ink, { font: BODY_SEMI });
    });
  });
}

const FLOORS = ['Procurement', 'Support triage', 'Infrastructure', 'Compliance', 'Claims', 'Scheduling'];

function sceneEverywhere(l, s) {
  fadeUp(at(l, 0.1), () => badge('forecast', 'Station 7 · forecast · speculative', LEFT_X, 220, 16));
  fadeUp(at(l, 0.3), () => displayText('Everywhere', LEFT_X, 340, 104));
  // functions an agent runs, laid out like machines on a floor
  const cy = 650, sy = said(s, 'system');
  FLOORS.forEach((f, i) => {
    const left = i < 3, x = left ? LEFT_X : RIGHT_X, y = cy - 150 + (i % 3) * 150;
    fadeUp(at(l, sy - 0.3 + i * 0.2, 0.5), () => {
      // a plain dot: the site's station markers mean sourced/argued/forecast
      push(); noStroke(); fill(C.tape); circle(left ? x + 14 : x - 14, y - 11, 16); pop();
      uiText(f, left ? x + 44 : x - 44, y, 36, P.ink, { align: left ? LEFT : RIGHT });
      kicker('agent-run', left ? x + 44 : x - 44, y + 34, 14, P.muted, { align: left ? LEFT : RIGHT });
    });
  });
  // whoever is accountable stands in it
  const ac = said(s, 'accountable');
  fadeUp(at(l, ac - 0.2, 0.5), () => { push(); noStroke(); fill(C.tape); circle(CX, cy, 34); pop(); });
  chalkCircle(CX, cy, 170, easeInOut((l - ac) / (said(s, 'stand') - ac + 0.6)), { seed: 19 });
  fadeUp(at(l, said(s, 'stand') - 0.1), () => italicText('able to stand in it', CX, cy + 260, 40, P.ink, { align: CENTER }));
}

// The walk's nine stops, in order, as the home page lists them.
const STOPS = ['parable', 'canon', 'canon', 'canon', 'transfer', 'transfer', 'transfer', 'forecast', 'colophon'];

function sceneInvite(l, s) {
  fadeUp(at(l, 0.0), () => kicker('A walk in nine stops', CX, 330, 22, P.muted, { align: CENTER }));
  const size = 200, title = 'GO AND SEE', tw = spacedWidth(title, size, DISPLAY, 0.05);
  const sw = spacedWidth('SEE', size, DISPLAY, 0.05), x0 = CX - tw / 2;
  tapeUnderline(x0 + tw - sw, 556, sw - size * 0.05, at(l, said(s, 'see') - 0.1, 0.5), 22);
  fadeUp(at(l, 0.05), () => displayText(title, CX, 548, size, P.ink, { align: CENTER }));
  // the street with its nine stops
  const y = 760, xa = 520, xb = W - 520, nine = said(s, 'nine') - 0.2;
  push(); noStroke(); fill(C.tape); rect(xa - 20, y - 5, (xb - xa + 40) * easeInOut((l - nine + 0.6) / 0.8), 10); pop();
  STOPS.forEach((k, i) => {
    const x = xa + (i * (xb - xa)) / (STOPS.length - 1);
    fadeUp(at(l, nine + i * 0.12, 0.4), () => {
      push(); noStroke(); fill(P.paper); circle(x, y, 40); pop();
      stationMarker(k, x, y, 14, P.ink);
    });
  });
  fadeUp(at(l, nine + 1.4), () => monoText('jdinkla.github.io/go-and-see', CX, 900, 30, P.ink, { align: CENTER }));
}

// ---------------------------------------------------------------- pieces

// A slightly bowed ink arrow from (x1, y1) to (x2, y2), drawn on by p.
function roughArrow(x1, y1, x2, y2, p) {
  if (p <= 0) return;
  const pts = [];
  const cx = (x1 + x2) / 2, cy = Math.min(y1, y2) - 60;
  const n = Math.ceil(30 * clamp01(p));
  for (let i = 0; i <= n; i++) {
    const u = i / 30, v = 1 - u;
    pts.push([v * v * x1 + 2 * v * u * cx + u * u * x2, v * v * y1 + 2 * v * u * cy + u * u * y2]);
  }
  push(); noFill(); stroke(P.ink); strokeWeight(3); strokeCap(ROUND);
  beginShape(); for (const [x, y] of pts) vertex(x, y); endShape();
  if (p >= 0.95) {
    const [xa, ya] = pts[pts.length - 3], a = Math.atan2(y2 - ya, x2 - xa);
    for (const d of [-0.5, 0.5]) line(x2, y2, x2 - Math.cos(a + d) * 22, y2 - Math.sin(a + d) * 22);
  }
  pop();
}
