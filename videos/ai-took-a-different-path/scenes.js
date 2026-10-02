// ai-took-a-different-path: six claims about AI from 2016 and their 2025 verdicts.
// Explains https://jdinkla.github.io/science/2025/12/30/ai-took-a-different-path.html
// Style: kladde. One scene per cue in script.yaml; reveals are anchored to
// spoken words with said(scene, word), using Whisper's spelling ("2016", "AI").

// One scene per narration cue, in script order; start/end come from timeline.json.
const SCENES = [
  { id: 'intro', nav: null, draw: sceneIntro },
  { id: 'general', nav: 'general', draw: sceneGeneral },
  { id: 'understand', nav: 'meaning', draw: sceneUnderstand },
  { id: 'creative', nav: 'creative', draw: sceneCreative },
  { id: 'introspection', nav: 'self', draw: sceneIntrospection },
  { id: 'consciousness', nav: 'conscious', draw: sceneConsciousness },
  { id: 'appear', nav: 'appearance', draw: sceneAppear },
  { id: 'takeaway', nav: null, draw: sceneTakeaway },
];

// The six claims of 2016 and their verdicts in 2025, as the article states them.
const CLAIMS = [
  { claim: 'AI is a narrow specialist', verdict: 'contested', mark: 'mixed' },
  { claim: "AI can't understand", verdict: 'refuted', sub: 'in practice', mark: 'refuted' },
  { claim: "AI isn't creative", verdict: 'refuted', sub: 'in practice', mark: 'refuted' },
  { claim: "AI can't look at itself", verdict: 'partly refuted', mark: 'mixed' },
  { claim: 'AI has no consciousness', verdict: 'still holds', mark: 'holds' },
  { claim: 'AI only appears intelligent', verdict: 'refuted', sub: 'as a distinction', mark: 'refuted' },
];
const MARK_COL = { refuted: C.pink, mixed: C.ink, holds: C.teal };
const STAMP_X = 1500, STAMP_Y = 900;
const CARD = { x: LEFT_X, y: 330, w: 920, h: 620 };

// ---------------------------------------------------------------- scenes

function sceneIntro(l, s) {
  fadeUp(at(l, 0.05), () => handText('AI took a different path', LEFT_X, 250, 96));
  const six = said(s, 'six');
  claimsCard({
    p: easeInOut((l - 0.4) / 0.8),
    rows: (i) => at(l, six + 0.15 * i, 0.5),
    boxes: easeInOut((l - said(s, 'checked')) / 0.8),
  });
  // 2016 -> 2025 on the right; the arrow is drawn while "before 2025" is said
  const x1 = 1200, x2 = 1720, y = 560;
  textFont(HAND); textSize(64);
  const w25 = textWidth('2025');
  fadeUp(at(l, said(s, '2016') - 0.1), () => handText('2016', x1, y - 40, 64));
  const t25 = said(s, '2025');
  roughCurve(curvePts(x1 + 40, y + 20, x2 - 60, y + 20, -0.18), { seed: 4, p: easeInOut((l - t25 + 0.5) / 0.6), weight: 3, head: true });
  fadeUp(at(l, t25), () => handText('2025', x2 - w25, y - 40, 64));
  fadeUp(at(l, said(s, 'nine') - 0.1), () => doodleNote('nine years later', x1 + 40, y + 120, 40, -0.03));
}

function sceneGeneral(l, s) {
  claimHeader(l, 0);
  // 2016: one system per task
  const sp = said(s, 'specialist');
  ['plays Go', 'reads images', 'translates'].forEach((label, i) => {
    const y = 370 + i * 130;
    fadeUp(at(l, sp - 0.3 + i * 0.2), () => {
      panel(LEFT_X, y, 380, 96, 1, 60 + i);
      handText(label, LEFT_X + 32, y + 62, 40);
    });
  });
  fadeUp(at(l, sp + 0.6), () => doodleNote('2016: one system, one task', LEFT_X, 820, 34, -0.02));
  // now: one language model doing all of it
  const lm = said(s, 'language'), px = 780, py = 370, pw = 540, ph = 330;
  panel(px, py, pw, ph, easeInOut((l - lm + 0.1) / 0.7), 70);
  fadeUp(at(l, lm + 0.3), () => handText('one language model', px + 36, py + 72, 46));
  [['translate', 'translate'], ['summarize', 'summarize'], ['write code', 'code']].forEach(([label, word], i) => {
    const t0 = said(s, word), y = py + 150 + i * 62;
    fadeUp(at(l, t0 - 0.1, 0.5), () => sansText(label, px + 100, y, 36));
    drawMark('holds', px + 60, y - 12, at(l, t0, 0.4), 300 + i);
  });
  fadeUp(at(l, said(s, 'all')), () => doodleNote('all in one', px + 330, py + ph - 30, 36, -0.05));
  revealLine(l, [
    { s: 'not general', t: said(s, 'not') - 0.1 },
    { s: ', but ', t: said(s, 'but') - 0.1 },
    { s: 'no longer narrow', t: said(s, 'longer') - 0.2, hl: 'yellow' },
  ], px, 790, 36);
  stamp(CLAIMS[0], STAMP_X, STAMP_Y, at(l, said(s, 'contested') - 0.05, 0.35));
}

function sceneUnderstand(l, s) {
  claimHeader(l, 1);
  // meaning from use: the word "cat" in the company it keeps
  const cx = 560, cy = 640;
  fadeUp(at(l, said(s, 'models') - 0.2), () => handText('cat', cx, cy, 120));
  const used = said(s, 'used');
  [
    ['feed the ', 'cat', '', LEFT_X, 420],
    ['the ', 'cat', ' purrs', 760, 440],
    ['a ', 'cat', ' chased the mouse', 840, 640],
    ['allergic to ', 'cats', '', LEFT_X, 820],
    ['the ', 'cat', ' sat on the mat', 700, 820],
  ].forEach(([pre, w, post, x, y], i) => {
    const t0 = used - 0.4 + i * 0.25;
    fadeUp(at(l, t0, 0.5), () => richLine([{ s: pre }, { s: w, hl: 'teal', p: at(l, t0 + 0.2, 0.4) }, { s: post }], x, y, 34));
  });
  // ...and no definition handed over
  const wo = said(s, 'without'), x = 1260, y = 380, w = 460, h = 230;
  fadeUp(at(l, wo - 0.1), () => {
    panel(x, y, w, h, 1, 80);
    monoText('dictionary', x + 30, y + 46, 22, C.muted);
    handText('cat (n.):', x + 30, y + 112, 44);
    sansText('a small domesticated', x + 30, y + 160, 28, C.muted);
    sansText('feline mammal …', x + 30, y + 198, 28, C.muted);
  });
  const no = said(s, 'means') - 0.2;
  roughPath([[x + 10, y + 20], [x + w - 10, y + h - 20]], { seed: 81, p: easeInOut((l - no) / 0.35), col: C.pink, weight: 5 });
  roughPath([[x + w - 10, y + 20], [x + 10, y + h - 20]], { seed: 82, p: easeInOut((l - no - 0.25) / 0.35), col: C.pink, weight: 5 });
  fadeUp(at(l, no + 0.4), () => doodleNote('never given', x + 30, y + h + 60, 36, -0.04));
  stamp(CLAIMS[1], STAMP_X, STAMP_Y, at(l, said(s, 'refuted') - 0.05, 0.35));
}

function sceneCreative(l, s) {
  claimHeader(l, 2);
  // a scale from dull to brilliant; AI lands in "good enough"
  const x1 = LEFT_X, x2 = 1600, y = 500, nd = said(s, 'need');
  const ge = said(s, 'good'), zx = 760, zw = 380;
  swipe('yellow', zx, y - 26, zw, 52, at(l, ge - 0.1, 0.5));
  roughPath([[x1, y], [x2, y]], { seed: 90, p: easeInOut((l - nd + 0.3) / 0.8), weight: 3 });
  fadeUp(at(l, nd), () => {
    handText('dull', x1, y + 60, 36, C.muted);
    textFont(HAND); textSize(36);
    handText('brilliant', x2 - textWidth('brilliant'), y + 60, 36, C.muted);
  });
  const br = said(s, 'brilliant');
  fadeUp(at(l, br - 0.1), () => {
    roughPath([[x2 - 10, y - 24], [x2 - 10, y + 12]], { seed: 91, weight: 3 });
    doodleNote('not needed', x2 - 230, y - 50, 34, -0.04);
  });
  fadeUp(at(l, ge), () => {
    push(); fill(C.hlTeal); stroke(C.ink); strokeWeight(2);
    svgShape(BLOB_NUM, zx + zw / 2 - 24, y - 24, 48, 48, 28, 28);
    noStroke(); fill(C.ink); textFont(HAND); textSize(22); textAlign(CENTER, CENTER);
    text('AI', zx + zw / 2, y - 2);
    pop();
    handText('good enough', zx + 70, y + 60, 36);
  });
  revealLine(l, [
    { s: 'good enough', t: ge, hl: 'yellow' },
    { s: '  +  ', t: said(s, 'cheaper') - 0.2 },
    { s: 'cheaper', t: said(s, 'cheaper') - 0.1, hl: 'teal' },
    { s: '  +  ', t: said(s, 'faster') - 0.2 },
    { s: 'faster', t: said(s, 'faster') - 0.1, hl: 'teal' },
  ], LEFT_X, 690, 44);
  const ec = said(s, 'economy');
  fadeUp(at(l, ec - 0.4), () => {
    handText('= enough to change the economy', LEFT_X, 820, 52);
    textFont(HAND); textSize(52);
    markerUnderline(LEFT_X + textWidth('= enough to change the '), 840, textWidth('economy'), at(l, ec, 0.5), C.hlPink);
  });
  stamp(CLAIMS[2], STAMP_X, STAMP_Y, at(l, said(s, 'refuted') - 0.05, 0.35));
}

const THOUGHT = [
  'Let me think step by step.',
  '1. The train leaves at 9:40.',
  '2. The trip takes 2 h 30 min.',
  '3. So it arrives at 12:10.',
];

function sceneIntrospection(l, s) {
  claimHeader(l, 3);
  const x = LEFT_X, y = 360, w = 1000, h = 430, rs = said(s, 'reasoning');
  fadeUp(at(l, rs - 0.6), () => {
    panel(x, y, w, h, 1, 100);
    monoText('model output', x + 32, y + 50, 22, C.muted);
    dashedLine(x + 24, y + 74, x + w - 24, y + 74);
  });
  typed(THOUGHT, x + 40, y + 140, 34, 58, (l - rs + 0.2) * 40);
  const db = said(s, 'doubts');
  fadeUp(at(l, db - 0.3, 0.5), () => richLine([
    { s: "I'm not sure the train runs on Sundays.", hl: 'pink', p: at(l, db, 0.6) },
  ], x + 40, y + 140 + 4 * 58 + 16, 34));
  fadeUp(at(l, db - 0.1), () => doodleNote('writes out its reasoning', x + w - 330, y - 14, 30, -0.03));
  fadeUp(at(l, said(s, 'shallow') - 0.1), () => doodleNote('shallow, but useful', x, 880, 44, -0.03));
  stamp(CLAIMS[3], STAMP_X, STAMP_Y, at(l, said(s, 'partly') - 0.05, 0.35));
}

function sceneConsciousness(l, s) {
  claimHeader(l, 4);
  stamp(CLAIMS[4], STAMP_X, STAMP_Y, at(l, said(s, 'holds') - 0.1, 0.35));
  // what it does vs. what it experiences
  const y = 380, w = 500, h = 340, ma = said(s, 'machine') - 0.3;
  fadeUp(at(l, ma), () => {
    panel(LEFT_X, y, w, h, 1, 110);
    monoText('what it does', LEFT_X + 30, y + 48, 22, C.muted);
    sansText('"I understand how', LEFT_X + 30, y + 140, 34);
    sansText(' you feel."', LEFT_X + 30, y + 186, 34);
    sansText('"That must be hard."', LEFT_X + 30, y + 260, 34);
  });
  const inner = said(s, 'inner') - 0.3, x2 = LEFT_X + w + 80;
  fadeUp(at(l, inner), () => {
    roughRect(x2, y, w, h, { seed: 111, col: C.faint, weight: 2.4 });
    monoText('what it experiences', x2 + 30, y + 48, 22, C.muted);
  });
  fadeUp(at(l, said(s, 'experience') - 0.1), () => {
    handText('?', x2 + w / 2 - 30, y + 250, 180, C.faint);
    doodleNote('no sign of it', x2 + 20, y + h + 70, 38, -0.03);
  });
}

function sceneAppear(l, s) {
  claimHeader(l, 5);
  // "appears" vs "is": the slash fades once the difference stops mattering
  const y = 420, ap = said(s, 'appears'), mt = said(s, 'mattering');
  textFont(SANS); textSize(48);
  const wa = textWidth('appears intelligent'), eq = LEFT_X + wa + 40;
  fadeUp(at(l, ap - 0.1), () => {
    swipe('teal', eq - 14, y - 46, 70, 60, at(l, mt, 0.5));
    sansText('appears intelligent', LEFT_X, y, 48);
    sansText('=', eq, y, 48);
    sansText('is intelligent', eq + 80, y, 48);
  });
  push();
  drawingContext.globalAlpha *= 1 - at(l, mt - 0.2, 0.5);
  roughPath([[eq + 30, y - 46], [eq + 6, y + 6]], { seed: 120, p: easeInOut((l - ap - 0.6) / 0.3), col: C.pink, weight: 4 });
  pop();
  fadeUp(at(l, said(s, 'work') - 0.3), () => doodleNote('if it does the work …', LEFT_X + 20, y + 76, 34, -0.02));
  // how adoption went: a staircase, one step per stage
  const steps = [
    ['"It\'s not real intelligence."', said(s, 'first')],
    ['"It\'s good enough."', said(s, 'then', 0)],
    ['"Why wouldn\'t we use it?"', said(s, 'then', 1)],
  ];
  steps.forEach(([q, t0], i) => {
    const x = LEFT_X + i * 480, sy = 820 - i * 110, w = 460;
    panel(x, sy, w, 100, easeInOut((l - t0 + 0.1) / 0.6), 130 + i);
    fadeUp(at(l, t0 + 0.1), () => handText(q, x + 28, sy + 64, 32));
  });
  stamp(CLAIMS[5], STAMP_X, STAMP_Y, at(l, mt + 0.2, 0.35));
}

function sceneTakeaway(l, s) {
  fadeUp(at(l, 0.05), () => handText('Checked in 2025', LEFT_X, 250, 96));
  claimsCard({ boxes: 1, marks: (i) => at(l, 0.3 + i * 0.25, 0.5) });
  const x = 1200;
  fadeUp(at(l, said(s, 'limits') - 0.2), () => {
    handText('The limits', x, 430, 64);
    handText('were real.', x, 500, 64);
  });
  fadeUp(at(l, said(s, 'misjudged') - 0.1), () => {
    sansText('What he misjudged:', x, 590, 34, C.muted);
    sansText('which ones would matter.', x, 636, 34, C.muted);
  });
  const df = said(s, 'different');
  fadeUp(at(l, said(s, 'took') - 0.2), () => {
    handText('AI took a', x, 780, 64);
    handText('different path.', x, 850, 64);
    textFont(HAND); textSize(64);
    markerUnderline(x, 870, textWidth('different path'), at(l, df, 0.6), C.hlPink);
  });
  fadeUp(at(l, df + 0.8), () => sansText('jdinkla.github.io', x, 950, 32, C.teal));
}

// ---------------------------------------------------------------- pieces

// The number blob and the claim as a big heading, under a small "2016".
function claimHeader(l, k) {
  fadeUp(at(l, 0.05), () => {
    doodleNote('2016', LEFT_X, 182, 34, -0.04);
    doodleNum(LEFT_X, 206, 76, String(k + 1));
    handText(CLAIMS[k].claim, LEFT_X + 104, 268, 84);
  });
}

// The 2016 list as a taped card: rows(i) reveals a row, boxes draws the
// checkboxes, marks(i) ticks row i with its verdict.
function claimsCard({ p = 1, rows = () => 1, boxes = 0, marks = () => 0 }) {
  if (p <= 0) return;
  const { x, y, w, h } = CARD;
  panel(x, y, w, h, p, 31);
  fadeUp(p, () => {
    tape(x + 70, y + 4, -0.5);
    tape(x + w - 70, y + 4, 0.5);
    handText("2016: six things AI can't do", x + 48, y + 100, 48);
    sansText('from "Die komplexe Perspektive"', x + 48, y + 146, 26, C.muted);
  });
  CLAIMS.forEach((c, i) => {
    const ry = y + 230 + i * 64, bx = x + 600, by = ry - 32;
    fadeUp(rows(i), () => {
      doodleNum(x + 44, ry - 38, 48, String(i + 1));
      sansText(c.claim, x + 112, ry, 32);
    });
    if (boxes > 0) roughRect(bx, by, 40, 40, { seed: 120 + i, p: boxes, weight: 2.2 });
    const m = marks(i);
    if (m > 0) {
      drawMark(c.mark, bx + 20, by + 20, m, 200 + i);
      fadeUp(m, () => handText(c.verdict, bx + 64, ry, 32, MARK_COL[c.mark]));
    }
  });
}

// A verdict mark centred on (cx, cy): tick (holds), cross (refuted), wave (mixed).
function drawMark(kind, cx, cy, p, seed) {
  if (p <= 0) return;
  const o = { seed, col: MARK_COL[kind], weight: 4, amp: 0.8, step: 6 };
  if (kind === 'holds') roughPath([[cx - 16, cy], [cx - 4, cy + 14], [cx + 20, cy - 18]], { ...o, p });
  else if (kind === 'refuted') {
    roughPath([[cx - 16, cy - 16], [cx + 16, cy + 16]], { ...o, p: p * 2 });
    roughPath([[cx + 16, cy - 16], [cx - 16, cy + 16]], { ...o, seed: seed + 50, p: p * 2 - 1 });
  } else {
    const pts = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([cx - 18 + 36 * u, cy + 7 * Math.sin(u * TWO_PI)]); }
    roughPath(pts, { ...o, p });
  }
}

// A rubber stamp with the 2025 verdict, pressed on as `p` goes 0 -> 1.
function stamp(c, x, y, p) {
  if (p <= 0) return;
  const col = MARK_COL[c.mark];
  push();
  drawingContext.globalAlpha *= p;
  translate(x, y); rotate(-0.07); scale(1.3 - 0.3 * p);
  if (c.mark === 'mixed') swipe('yellow', -190, -64, 380, 128, 1);
  roughRect(-210, -80, 420, 160, { seed: 7, col, weight: 3.4 });
  roughRect(-198, -68, 396, 136, { seed: 8, col, weight: 1.6 });
  noStroke(); fill(col); textFont(HAND); textAlign(CENTER, BASELINE);
  textSize(26); text('2025', 0, -36);
  textSize(c.verdict.length > 10 ? 48 : 58); text(c.verdict, 0, c.sub ? 20 : 34);
  if (c.sub) { textSize(28); text(c.sub, 0, 58); }
  pop();
}

// Segments of one line, each fading in at its own time `t` (optionally on a swipe).
function revealLine(l, segs, x, y, size, font = SANS) {
  push(); textFont(font); textSize(size);
  let cx = x;
  const xs = segs.map((g) => { const x0 = cx; cx += textWidth(g.s); return x0; });
  pop();
  segs.forEach((g, i) => fadeUp(at(l, g.t, 0.5), () => richLine([{ s: g.s, hl: g.hl, p: at(l, g.t + 0.15, 0.5) }], xs[i], y, size, font)));
}

// Typewriter text: the first `chars` characters of `lines`.
function typed(lines, x, y, size, lh, chars, col = C.text) {
  let left = Math.max(0, Math.floor(chars));
  lines.forEach((line, i) => {
    const shown = line.slice(0, left);
    left -= shown.length;
    if (shown) sansText(shown, x, y + i * lh, size, col);
  });
}
