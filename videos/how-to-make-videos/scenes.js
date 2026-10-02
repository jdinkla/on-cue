// how-to-make-videos: a short narrated how-to about this studio itself.
// Style: kladde. One scene per cue in script.yaml; reveals are anchored to
// spoken words with said(scene, word), using Whisper's spelling ("P5", "FFmpeg").

// One scene per narration cue, in script order; start/end come from timeline.json.
const SCENES = [
  { id: 'title', nav: null, draw: sceneTitle },
  { id: 'frames', nav: 'frames', draw: sceneFrames },
  { id: 'pipeline', nav: 'pipeline', draw: scenePipeline },
  { id: 'code', nav: 'code', draw: sceneCode },
  { id: 'loop', nav: 'loop', draw: sceneLoop },
  { id: 'outro', nav: null, draw: sceneOutro },
];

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
  fadeUp(at(l, 0.6), () => tapedCard(1320, 330, 400, 380, -0.03, (x, y, w, h) => miniArt(x, y, w, h, frame / FPS)));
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

