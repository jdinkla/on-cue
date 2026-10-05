// go-and-see-short: a 9:16 YouTube Short cut of go-and-see (format: short).
// Style: gemba. One scene per cue in script.yaml; reveals are anchored to
// spoken words with said(scene, word), using Whisper's spelling ("1950",
// "Taiichi", "Ono"; the gemba cue's "genba" is not anchored on).
// Portrait: one idea per screen, all of it between TOP and H - SAFE.bottom.

const SCENES = [
  { id: 'circle', era: 'concrete', nav: 'Prologue — the chalk circle', draw: sceneCircle },
  { id: 'gemba', era: 'warm', nav: 'The actual place', draw: sceneGemba },
  { id: 'dashboard', era: 'cool', nav: 'The floor dissolves', draw: sceneDashboard },
  { id: 'layers', era: 'cool', nav: 'The new gemba', draw: sceneLayers },
  { id: 'invite', era: 'warm', nav: 'Go and see', draw: sceneInvite },
];

// Centre of the safe column (the right margin is wider than the left).
const MX = (LEFT_X + RIGHT_X) / 2;

// ---------------------------------------------------------------- scenes

function sceneCircle(l, s) {
  fadeUp(at(l, 0.1), () => kicker('Prologue · told as parable', MX, 370, 20, P.muted, { align: CENTER }));
  fadeUp(at(l, said(s, '1950') - 0.2), () => displayText('1950', MX, 520, 130, P.ink, { align: CENTER }));
  fadeUp(at(l, said(s, 'taiichi') - 0.2), () => displayText('Taiichi Ohno', MX, 610, 64, P.ink, { align: CENTER }));
  const cy = 930;
  chalkCircle(MX, cy, 220, easeInOut((l - said(s, 'chalk') + 0.3) / 1.6));
  fadeUp(at(l, said(s, 'chalk') + 0.6), () => displayText('The chalk circle', MX, 1250, 80, P.ink, { align: CENTER }));
  const mg = said(s, 'manager');
  fadeUp(at(l, mg - 0.2, 0.5), () => { push(); noStroke(); fill(C.tape); circle(MX, cy, 40); pop(); });
  fadeUp(at(l, said(s, 'stand') - 0.1), () => italicText('“Stand there. Watch.”', MX, 1360, 50, P.ink, { align: CENTER }));
}

function sceneGemba(l, s) {
  fadeUp(at(l, 0.1), () => paragraph('What is really happening lives in one place.', MX, 450, 720, 48, { align: CENTER }));
  const jp = said(s, 'japanese'), ac = said(s, 'actual');
  fadeUp(at(l, jp - 0.1), () => kicker('the Japanese word', MX, 760, 22, P.muted, { align: CENTER }));
  const size = 290, word = 'GEMBA', gw = spacedWidth(word, size, DISPLAY, 0.05);
  tapeUnderline(MX - gw / 2, 1010, gw, at(l, ac - 0.3, 0.6), 26);
  fadeUp(at(l, jp + 0.6), () => displayText(word, MX, 1000, size, P.ink, { align: CENTER }));
  fadeUp(at(l, ac - 0.1), () => kicker('the actual place', MX, 1120, 28, P.ink, { align: CENTER }));
}

const TILES = [
  ['AI adoption', '84%', 'up from 76%'],
  ['Throughput', '+40%', 'vs. last quarter'],
  ['AI-assisted PRs', '61%', 'of all merges'],
  ['Avg. cycle time', '−18%', 'improving'],
];

function sceneDashboard(l, s) {
  fadeUp(at(l, 0.1), () => {
    badge('transfer', 'Station 4 · 1990 to yesterday', LEFT_X, 380, 16);
    displayText('The floor', LEFT_X, 520, 120);
    displayText('dissolves', LEFT_X, 630, 120);
  });
  const db = said(s, 'dashboards') - 0.3, tw = 390, gap = RIGHT_X - LEFT_X - 2 * tw, nn = said(s, 'none');
  TILES.forEach(([label, value, delta], i) => {
    const x = LEFT_X + (i % 2) * (tw + gap), y = 720 + Math.floor(i / 2) * 240;
    fadeUp(at(l, db + i * 0.15, 0.5), () => {
      push();
      drawingContext.globalAlpha *= 1 - 0.55 * at(l, nn, 0.8);
      dashTile(x, y, tw, 200, label, value, delta);
      pop();
    });
  });
  fadeUp(at(l, said(s, 'every') - 0.1), () => kicker('every number is true', LEFT_X, 1240, 22, C.up));
  fadeUp(at(l, nn - 0.1), () => {
    italicText('…and none of them is the work.', LEFT_X, 1350, 56);
    tapeUnderline(LEFT_X + spacedWidth('…and none of them is ', 56, ITALIC), 1364,
      spacedWidth('the work', 56, ITALIC), at(l, said(s, 'work', 1) - 0.1, 0.5), 9);
  });
}

const LAYERS = [
  { word: 'transcript', name: 'The transcript', what: 'the agent session, prompt by prompt' },
  { word: 'harness', name: 'The harness', what: 'everything that shapes the agent' },
  { word: 'flow', name: 'The flow', what: 'intent to running software' },
];

function sceneLayers(l, s) {
  fadeUp(at(l, 0.1), () => badge('transfer', 'Station 5 · the new gemba', LEFT_X, 380, 16));
  fadeUp(at(l, said(s, 'split') - 0.2), () => {
    displayText('Three', LEFT_X, 520, 120);
    displayText('layers', LEFT_X, 630, 120);
  });
  LAYERS.forEach((ly, i) => {
    const y = 700 + i * 250, t0 = said(s, ly.word) - 0.2;
    fadeUp(at(l, t0, 0.6), () => {
      push(); fill(P.surface); stroke(P.rule); strokeWeight(1.5); rect(LEFT_X, y, RIGHT_X - LEFT_X, 220, 6); pop();
      kicker(`Layer ${i + 1}`, LEFT_X + 36, y + 56, 18);
      displayText(ly.name, LEFT_X + 36, y + 132, 70);
      italicText(ly.what, LEFT_X + 36, y + 186, 32, P.muted);
    });
  });
}

const STOPS = ['parable', 'canon', 'canon', 'canon', 'transfer', 'transfer', 'transfer', 'forecast', 'colophon'];

function sceneInvite(l, s) {
  fadeUp(at(l, 0.0), () => kicker('A walk in nine stops', MX, 520, 24, P.muted, { align: CENTER }));
  const size = 210, sw = spacedWidth('SEE', size, DISPLAY, 0.05);
  fadeUp(at(l, 0.05), () => {
    displayText('Go and', MX, 760, size, P.ink, { align: CENTER });
    tapeUnderline(MX - sw / 2, 975, sw - size * 0.05, at(l, said(s, 'see') - 0.1, 0.5), 24);
    displayText('see', MX, 965, size, P.ink, { align: CENTER });
  });
  // the street with its nine stops
  const y = 1160, xa = LEFT_X + 30, xb = RIGHT_X - 30, nine = said(s, 'nine') - 0.2;
  push(); noStroke(); fill(C.tape); rect(xa - 20, y - 5, (xb - xa + 40) * easeInOut((l - nine + 0.6) / 0.8), 10); pop();
  STOPS.forEach((k, i) => {
    const x = xa + (i * (xb - xa)) / (STOPS.length - 1);
    fadeUp(at(l, nine + i * 0.12, 0.4), () => {
      push(); noStroke(); fill(P.paper); circle(x, y, 40); pop();
      stationMarker(k, x, y, 14, P.ink);
    });
  });
  fadeUp(at(l, nine + 1.2), () => monoText('jdinkla.github.io/go-and-see', MX, 1300, 30, P.ink, { align: CENTER }));
}
