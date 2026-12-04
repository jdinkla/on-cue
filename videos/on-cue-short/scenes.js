// on-cue-short: a 9:16 Short about this studio itself (format: short), and
// the repo's example for portrait and for the gemba style.
// One scene per cue in script.yaml; reveals are anchored to spoken words
// with said(scene, word), using Whisper's spelling ("FFmpeg").
// Portrait: one idea per screen, all of it between TOP and H - SAFE.bottom.
// What the scenes show about this video (cue lengths, word times, frame
// counts) is read from its own timeline, never typed in.

STYLE.brand = 'ON CUE';  // gemba's header name

const SCENES = [
  { id: 'hook', era: 'warm', nav: 'The other way round', draw: sceneHook },
  { id: 'script', era: 'warm', nav: 'A script', draw: sceneScript },
  { id: 'words', era: 'cool', nav: 'Word times', draw: sceneWords },
  { id: 'cue', era: 'concrete', nav: 'On cue', draw: sceneCue },
  { id: 'render', era: 'cool', nav: 'Frame by frame', draw: sceneRender },
  { id: 'outro', era: 'warm', nav: 'Made that way', draw: sceneOutro },
];

// The safe column (the right margin is wider than the left) and its centre.
const CW = RIGHT_X - LEFT_X, MX = (LEFT_X + RIGHT_X) / 2;

// Scene-local time of the cue's last word, whatever Whisper heard it as.
const lastWord = (s) => s.cue.words[s.cue.words.length - 1].start_s - s.start;

// A stand-in waveform: n bars between x and x + w, the first `played` of them inked.
function waveform(x, y, w, h, n, played, on, off, seed = 3) {
  push(); noStroke();
  for (let i = 0; i < n; i++) {
    const a = 0.15 + 0.85 * Math.pow(noise(seed, i * 0.37), 1.6) * (0.55 + 0.45 * Math.sin(i * 0.9 + seed));
    fill(i < played ? on : off);
    rect(x + (i * w) / n, y - (h * a) / 2, (w / n) * 0.55, h * a, 2);
  }
  pop();
}

// ---------------------------------------------------------------- scenes

function sceneHook(l, s) {
  fadeUp(at(l, 0.1), () => {
    kicker('How this short was made', LEFT_X, 380, 20);
    displayText('Which comes', LEFT_X, 520, 120);
    displayText('first?', LEFT_X, 630, 120);
  });
  // two cards, picture above voice; on "made the other way round" they change places
  const swap = easeInOut((l - said(s, 'made') + 0.1) / 0.8);
  const slots = [720, 960], h = 200;
  const card = (name, what, from, to, t0, hot) => fadeUp(at(l, t0, 0.5), () => {
    const y = lerp(slots[from], slots[to], swap);
    push(); fill(P.surface); stroke(P.rule); strokeWeight(1.5); rect(LEFT_X + 150, y, CW - 150, h, 6); pop();
    if (hot) { push(); noStroke(); fill(C.tape); rect(LEFT_X + 150, y, 12, h * swap); pop(); }
    displayText(name, LEFT_X + 196, y + 108, 84);
    italicText(what, LEFT_X + 196, y + 160, 32, P.muted);
  });
  card('The picture', 'drawn and animated', 0, 1, said(s, 'drawn') - 0.2, false);
  card('The voice', 'spoken and measured', 1, 0, said(s, 'voice') - 0.2, true);
  // the slots keep their labels; the cards move
  fadeUp(at(l, said(s, 'drawn') - 0.2), () => kicker('first', LEFT_X, slots[0] + 112, 22));
  fadeUp(at(l, said(s, 'voice') - 0.2), () => kicker('then', LEFT_X, slots[1] + 112, 22));
  const th = said(s, 'this');
  fadeUp(at(l, th - 0.1), () => {
    italicText('This one: the other way round.', LEFT_X, 1300, 54);
    tapeUnderline(LEFT_X + spacedWidth('This one: ', 54, ITALIC), 1314,
      spacedWidth('the other way round', 54, ITALIC), at(l, said(s, 'other') - 0.1, 0.6), 9);
  });
}

function sceneScript(l, s) {
  fadeUp(at(l, 0.1), () => {
    kicker('Step 1 · script.yaml', LEFT_X, 380, 20);
    displayText('The script', LEFT_X, 520, 120);
  });
  // this video's own cues, typed into the panel
  const cues = TIMELINE.cues;
  const clip = (t) => (t.length > 40 ? `${t.slice(0, 39).trimEnd()}…` : t);
  const lines = cues.map((c, i) => [String(i + 1).padStart(2, '0'), c.id, clip(c.caption)]);
  const typed = said(s, 'script') - 0.4;
  fadeUp(at(l, typed, 0.5), () => transcript(LEFT_X, 590, CW, 'one line per scene', lines, (l - typed) * 130));
  // ...and how long each one turned out to be
  const sp = said(s, 'spoken') - 0.2, ms = said(s, 'length') - 0.2;
  const longest = Math.max(...cues.map((c) => c.duration_s)), x0 = LEFT_X + 130, full = CW - 130 - 130;
  fadeUp(at(l, sp), () => kicker('spoken, then measured', LEFT_X, 1010, 20));
  cues.forEach((c, i) => {
    const y = 1070 + i * 62, w = (full * c.duration_s) / longest;
    fadeUp(at(l, sp + i * 0.1, 0.4), () => monoText(c.id, LEFT_X, y + 8, 22, P.ink));
    push(); noStroke(); fill(C.tape); rect(x0, y - 12, w * at(l, sp + 0.1 + i * 0.1, 0.8), 22); pop();
    fadeUp(at(l, ms + i * 0.08, 0.4), () => monoText(`${c.duration_s.toFixed(1)} s`, x0 + w + 16, y + 8, 22, P.ink, { font: MONO_MED }));
  });
}

function sceneWords(l, s) {
  fadeUp(at(l, 0.1), () => {
    kicker('Step 2 · transcribed', LEFT_X, 380, 20);
    displayText('Word times', LEFT_X, 520, 120);
  });
  // the cue as a strip of sound with a playhead...
  const dur = s.cue.duration_s, n = 74, u = clamp01(l / dur);
  fadeUp(at(l, 0.2), () => {
    waveform(LEFT_X, 680, CW, 130, n, Math.floor(u * n), P.ink, P.rule, 11);
    push(); stroke(C.andon); strokeWeight(3); line(LEFT_X + CW * u, 600, LEFT_X + CW * u, 760); pop();
    monoText(`${Math.min(l, dur).toFixed(2)} s`, LEFT_X + CW * u, 800, 20, P.muted, { align: u > 0.85 ? RIGHT : LEFT });
  });
  // ...and its words, each lit at the time Whisper measured for it
  const size = 60, lh = 150, space = spacedWidth(' ', size, BODY);
  let x = LEFT_X, y = 940;
  s.cue.words.forEach((w, i, all) => {
    const ww = spacedWidth(w.word, size, BODY);
    if (x + ww > RIGHT_X) { x = LEFT_X; y += lh; }
    const t0 = w.start_s - s.start, t1 = i + 1 < all.length ? all[i + 1].start_s - s.start : dur;
    const lit = l >= t0, wx = x, wy = y;
    fadeUp(at(l, 0.3), () => {
      if (lit && l < t1) tapeUnderline(wx, wy + 10, ww, 1, 9, 0);
      bodyText(w.word, wx, wy, size, lit ? P.ink : P.rule);
      if (lit) monoText(t0.toFixed(2), wx + ww / 2, wy + 46, 18, P.muted, { align: CENTER });  // centred: short words sit close
    });
    x += ww + space;
  });
  fadeUp(at(l, said(s, 'knows') - 0.1), () => italicText('the times of this very sentence', LEFT_X, y + 190, 36, P.muted));
}

function sceneCue(l, s) {
  fadeUp(at(l, 0.1), () => kicker('Step 3 · scenes.js', LEFT_X, 380, 20));
  // a hard-coded time, struck out; then the word as the trigger
  const hard = said(s, 'hard') - 0.3, strike = said(s, 'time'), ap = said(s, 'appear') - 0.2;
  fadeUp(at(l, 0.1), () => { push(); noStroke(); fill(C.terminal); rect(LEFT_X, 430, CW, 250, 8); pop(); });
  const cx = LEFT_X + 40, ms = 34;
  fadeUp(at(l, hard, 0.4), () => {
    monoText('show(title, 3.0)', cx, 520, ms, C.terminalDim);
    const w = spacedWidth('show(title, 3.0)', ms, MONO);
    push(); stroke(C.andon); strokeWeight(4); line(cx - 6, 509, cx - 6 + (w + 12) * at(l, strike, 0.4), 509); pop();
  });
  fadeUp(at(l, ap, 0.4), () => {
    // separate tokens, so each can have its colour
    const a = 'show(title, ', b = "said('cue')";
    monoText(a, cx, 620, ms, C.terminalInk);
    monoText(b, cx + spacedWidth(a, ms, MONO), 620, ms, C.tape, { font: MONO_MED });
    monoText(')', cx + spacedWidth(a, ms, MONO) + spacedWidth(b, ms, MONO_MED), 620, ms, C.terminalInk);
  });
  // the word itself, on cue
  const cue = said(s, 'cue'), cy = 1040;
  chalkCircle(MX, cy, 260, easeInOut((l - cue + 0.5) / 1.1));
  fadeUp(at(l, cue, 0.35), () => displayText('On cue', MX, cy + 52, 150, P.ink, { align: CENTER }));
  fadeUp(at(l, said(s, 'spoken') - 0.5), () => italicText('when the word is spoken', MX, 1420, 50, P.ink, { align: CENTER }));
}

function sceneRender(l, s) {
  fadeUp(at(l, 0.1), () => {
    kicker('Step 4 · render.py', LEFT_X, 380, 20);
    displayText('Frame', LEFT_X, 520, 120);
    displayText('by frame', LEFT_X, 630, 120);
  });
  // the first frames and the last ones, as small portrait cards
  const fr = said(s, 'frame') - 0.2, w = 128, h = 228, gap = (CW - 5 * w) / 4, y = 710;
  [0, 1, 2, TOTAL - 2, TOTAL - 1].forEach((n, k) => {
    const x = LEFT_X + k * (w + gap);
    fadeUp(at(l, fr + k * 0.16, 0.4), () => {
      push(); fill(P.surface); stroke(P.rule); strokeWeight(1.5); rect(x, y, w, h, 4); pop();
      push(); noStroke(); fill(C.concrete); rect(x, y + 20, w, 8); fill(C.tape); circle(x + 20 + k * 22, y + 24, 9); pop();
      push(); noStroke(); fill(P.rule); rect(x + 16, y + 60, w - 50, 12); rect(x + 16, y + 84, w - 32, 12); pop();
      monoText(pad(n), x, y + h + 34, 20, P.muted);
    });
  });
  fadeUp(at(l, fr + 0.5, 0.4), () => {  // "and so on" between the third card and the fourth
    push(); noStroke(); fill(P.muted);
    for (let d = -1; d <= 1; d++) circle(LEFT_X + 3 * (w + gap) - gap / 2 + d * 11, y + h / 2, 5);
    pop();
  });
  fadeUp(at(l, said(s, 'frame', 1) + 0.2), () => {
    kicker('you are watching frame', LEFT_X, 1070, 20);
    monoText(pad(frame), LEFT_X + spacedWidth('YOU ARE WATCHING FRAME', 20, MONO, 0.16) + 24, 1078, 50, P.ink, { font: MONO_MED });
  });
  // picture and sound, then one file
  const ff = said(s, 'ffmpeg') - 0.2, x0 = LEFT_X + 170, tw = CW - 170;
  fadeUp(at(l, ff, 0.5), () => {
    kicker('picture', LEFT_X, 1178, 20);
    push(); noStroke(); fill(C.tape);
    for (let i = 0; i < 26; i++) rect(x0 + (i * tw) / 26, 1150, tw / 26 - 5, 40, 2);
    pop();
  });
  fadeUp(at(l, ff + 0.3, 0.5), () => {
    kicker('sound', LEFT_X, 1248, 20);
    waveform(x0, 1240, tw, 44, 60, 60, P.ink, P.ink, 23);
  });
  fadeUp(at(l, said(s, 'joins') + 0.2, 0.5), () => {
    push(); noStroke(); fill(C.concrete); rect(LEFT_X, 1310, CW, 96, 48); pop();
    monoText('movie.mp4', MX, 1370, 36, C.chalk, { font: MONO_MED, align: CENTER });
    monoText(`${TOTAL} frames · ${SECONDS.toFixed(1)} s · ${W} × ${H}`, MX, 1456, 22, P.muted, { align: CENTER, spacing: 0.08 });
  });
}

const STEPS = ['The script', 'Word times', 'On cue', 'Frame by frame'];  // the four scenes before this one

function sceneOutro(l, s) {
  // "made exactly that way": the four steps again, as stops on the yellow street
  fadeUp(at(l, 0.0), () => kicker('Made exactly that way', LEFT_X, 380, 20));
  const y0 = 470, dy = 92, sx = LEFT_X + 12, last = said(s, 'way');
  street(sx, y0 - 30, y0 + (STEPS.length - 1) * dy + 30, easeInOut(l / Math.max(1, last)), 10);
  STEPS.forEach((step, i) => {
    const y = y0 + i * dy;
    fadeUp(at(l, 0.2 + (i * (last - 0.2)) / STEPS.length, 0.4), () => {
      push(); stroke(P.ink); strokeWeight(3); fill(P.paper); circle(sx, y, 26); pop();
      displayText(step, LEFT_X + 60, y + 20, 58);
    });
  });
  // "it's called": the name
  const name = said(s, 'called') + 0.2, size = 200, cw = spacedWidth('CUE', size, DISPLAY, 0.05);
  fadeUp(at(l, name, 0.4), () => {
    displayText('On', MX, 1040, size, P.ink, { align: CENTER });
    tapeUnderline(MX - cw / 2, 1230, cw - size * 0.05, at(l, lastWord(s) - 0.1, 0.5), 22);
    displayText('cue', MX, 1220, size, P.ink, { align: CENTER });
  });
  fadeUp(at(l, lastWord(s) + 0.6), () => {
    monoText('github.com/jdinkla/on-cue', MX, 1370, 32, P.ink, { align: CENTER });
    kicker('Python · p5.js · ffmpeg', MX, 1440, 20, P.muted, { align: CENTER });
  });
}
