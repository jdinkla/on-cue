// GEMBA: the style of https://jdinkla.github.io/go-and-see/ ("Go and See").
// A walk in stations: condensed caps headlines, a serif voice, mono kickers,
// warm paper for the factory era, cool paper for the digital one, concrete
// with chalk for the floor itself, and a yellow street line. See STYLE.md.

const C = {
  // eras (the site's [data-era] palettes)
  paperWarm: '#EFE8D8', surfaceWarm: '#E9E1CD', inkWarm: '#26211A', mutedWarm: '#5C5342', ruleWarm: '#D9CFB8',
  paperCool: '#E7EAEE', surfaceCool: '#F2F4F7', inkCool: '#171D25', mutedCool: '#48525E', ruleCool: '#C6CDD6',
  concrete: '#262623', concrete2: '#2E2E2A', chalk: '#F4F1E6', chalkDim: '#A39E8F',
  // accents
  tape: '#EFB70A', tapeInk: '#1A1710', andon: '#C33A2E',
  // transcripts
  terminal: '#14181E', terminalInk: '#D7DEE6', terminalDim: '#7C8894',
  voiceHuman: '#EFB70A', voiceAgent: '#9FB2C4', wasteNote: '#C9B25B',
  // the dashboard toy
  tile: '#FDFDFB', up: '#2E7D4F', tileMuted: '#8F8B7E',
};
const DISPLAY = 'Barlow Condensed 700', UI = 'Barlow Condensed 600';
const BODY = 'Spectral', ITALIC = 'Spectral Italic', BODY_SEMI = 'Spectral 600';
const MONO = 'IBM Plex Mono', MONO_MED = 'IBM Plex Mono 500';
// Margins: 240 in landscape; in portrait just inside the format's SAFE margins.
const LEFT_X = W > H ? 240 : SAFE.left + 30, RIGHT_X = W - (W > H ? 240 : SAFE.right + 30), CX = W / 2;
// The header starts at SAFE.top (0 in landscape); content starts below TOP.
const HEADER_Y = SAFE.top, HEADER_H = 84, STRIP_H = 40, TOP = HEADER_Y + HEADER_H + STRIP_H;

const ERAS = {
  warm: { paper: C.paperWarm, surface: C.surfaceWarm, ink: C.inkWarm, muted: C.mutedWarm, rule: C.ruleWarm },
  cool: { paper: C.paperCool, surface: C.surfaceCool, ink: C.inkCool, muted: C.mutedCool, rule: C.ruleCool },
  concrete: { paper: C.concrete, surface: C.concrete2, ink: C.chalk, muted: C.chalkDim, rule: '#45443F' },
};

let P = ERAS.warm;  // the current era's palette, blended at scene changes; read by scenes

const STYLE = {
  brand: 'GO AND SEE',  // the header's name; a video may set STYLE.brand in its scenes.js
  fonts: [DISPLAY, UI, BODY, ITALIC, BODY_SEMI, MONO, MONO_MED],
  setup() {},
  paper() {
    P = eraAt(frame / FPS);
    background(P.paper);
  },
  under(t) { drawHeader(t); },
  over() {},
};

// The palette at time t: a scene's `era` (default warm), blended from the
// previous scene's era over the first 0.8 s of the scene.
function eraAt(t) {
  if (!TIMELINE) return ERAS.warm;
  const i = SCENES.findIndex((s) => t >= s.start && t < s.end);
  if (i < 0) return ERAS[SCENES[SCENES.length - 1].era || 'warm'];
  const cur = ERAS[SCENES[i].era || 'warm'];
  const prev = i > 0 ? ERAS[SCENES[i - 1].era || 'warm'] : cur;
  const u = easeInOut((t - SCENES[i].start) / 0.8);
  if (prev === cur || u >= 1) return cur;
  const out = {};
  for (const k of Object.keys(cur)) out[k] = lerpColor(color(prev[k]), color(cur[k]), u);
  return out;
}

// ---------------------------------------------------------------- chrome

// The site's header (brand, rule) and its "YOU ARE HERE" strip, with one
// stop per scene on a yellow street line; the current stop is ringed.
function drawHeader(t) {
  // the header stays on paper when the floor below it is concrete
  const cur = activeScene(t);
  const hp = cur && cur.era === 'concrete' ? ERAS.warm : P;
  const y0 = HEADER_Y;
  push();
  noStroke(); fill(hp.paper); rect(0, 0, W, y0 + HEADER_H);
  stroke(hp.rule); strokeWeight(1.5); line(0, y0 + HEADER_H, W, y0 + HEADER_H);
  pop();
  uiText(STYLE.brand, LEFT_X, y0 + 56, 34, hp.ink, { font: DISPLAY, spacing: 0.08 });

  push(); noStroke(); fill(C.concrete); rect(0, y0 + HEADER_H, W, STRIP_H); pop();
  const y = y0 + HEADER_H + STRIP_H / 2;
  const xl = Math.max(24, SAFE.left);
  monoText('YOU ARE HERE', xl, y + 6, 15, C.terminalDim, { spacing: 0.16 });
  const stops = SCENES.filter((s) => s.nav);
  const x0 = xl + 166, x1 = x0 + Math.max(1, stops.length - 1) * 30;
  push(); stroke(C.tape); strokeWeight(3); line(x0 - 8, y, x1 + 8, y); pop();
  stops.forEach((s, i) => {
    const x = x0 + i * 30;
    push(); noStroke(); fill(C.tape); circle(x, y, 7); pop();
    if (s === cur) { push(); noFill(); stroke(C.chalk); strokeWeight(2.4); circle(x, y, 18); pop(); }
  });
  if (cur && cur.nav) monoText(cur.nav.toUpperCase(), x1 + 36, y + 6, 15, C.chalk, { spacing: 0.12 });
}

// ---------------------------------------------------------------- text

// Draw `s` with the canvas's letter spacing (in em), from the site's CSS.
function spacedText(s, x, y, size, col, font, { spacing = 0, align = LEFT } = {}) {
  push();
  noStroke(); fill(col); textFont(font); textSize(size); textAlign(align, BASELINE);
  drawingContext.letterSpacing = `${(spacing * size).toFixed(2)}px`;
  text(s, x, y);
  pop();
}

// Width of `s` as spacedText draws it.
function spacedWidth(s, size, font, spacing = 0) {
  push();
  textFont(font); textSize(size);
  drawingContext.letterSpacing = `${(spacing * size).toFixed(2)}px`;
  const w = textWidth(s);
  pop();
  return w;
}

// Headlines: condensed caps, letter-spaced .05em, as the site's h1-h4.
function displayText(s, x, y, size, col = P.ink, o = {}) { spacedText(s.toUpperCase(), x, y, size, col, DISPLAY, { spacing: 0.05, ...o }); }
function uiText(s, x, y, size, col = P.ink, o = {}) { spacedText(s.toUpperCase(), x, y, size, col, o.font || UI, { spacing: 0.12, ...o }); }
// Kickers like "STATION 5 · TRANSFER · ARGUED, NOT SOURCED": mono caps, spaced .16em.
function monoText(s, x, y, size, col = P.muted, o = {}) { spacedText(s, x, y, size, col, o.font || MONO, { spacing: 0, ...o }); }
function kicker(s, x, y, size = 18, col = P.muted, o = {}) { monoText(s.toUpperCase(), x, y, size, col, { spacing: 0.16, ...o }); }
function bodyText(s, x, y, size, col = P.ink, o = {}) { spacedText(s, x, y, size, col, o.font || BODY, o); }
function italicText(s, x, y, size, col = P.ink, o = {}) { spacedText(s, x, y, size, col, ITALIC, o); }

// Word-wrap `s` to width w in `font`; returns the lines.
function wrapText(s, font, size, w) {
  push(); textFont(font); textSize(size);
  const lines = [];
  let line = '';
  for (const word of s.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && textWidth(next) > w) { lines.push(line); line = word; } else line = next;
  }
  if (line) lines.push(line);
  pop();
  return lines;
}

// A wrapped paragraph (the site's italic lede by default), centred or left.
function paragraph(s, x, y, w, size, { font = ITALIC, col = P.ink, lh = 1.6, align = LEFT } = {}) {
  wrapText(s, font, size, w).forEach((line, i) => spacedText(line, x, y + i * size * lh, size, col, font, { align }));
}

// ---------------------------------------------------------------- motifs

// The yellow "tape" under a headline word (the site's title underline),
// laid down left to right as p goes 0 -> 1.
function tapeUnderline(x, y, w, p, h = 12, a = -0.012) {
  if (p <= 0) return;
  push();
  translate(x, y); rotate(a);
  noStroke(); fill(C.tape);
  rect(-4, 0, (w + 8) * clamp01(p), h);
  pop();
}

// Ohno's chalk circle, as on the prologue page: a thick dashed stroke and a
// faint second pass, roughened like the site's feTurbulence filter. Drawn on
// clockwise from the top as p goes 0 -> 1. Static (no boil): chalk stays put.
function chalkCircle(cx, cy, r, p, { seed = 7, col = C.chalk, weight = 6 } = {}) {
  if (p <= 0) return;
  const s = r / 88;  // the SVG's circle has r = 88
  const pass = (rr, w, dash, alpha, k) => {
    push();
    noFill(); stroke(col); strokeWeight(w * s); strokeCap(ROUND); strokeJoin(ROUND);
    drawingContext.globalAlpha *= alpha;
    drawingContext.setLineDash(dash.map((d) => d * s));
    beginShape();
    const n = Math.max(2, Math.ceil(240 * clamp01(p)));
    for (let i = 0; i <= n; i++) {
      const a = -HALF_PI + (i / 240) * TWO_PI;
      const j = (noise(seed + k, Math.cos(a) * 1.4 + 2, Math.sin(a) * 1.4 + 2) - 0.5) * 7 * s;
      vertex(cx + Math.cos(a) * (rr * s + j), cy + Math.sin(a) * (rr * s + j));
    }
    endShape();
    pop();
  };
  pass(88, weight, [200, 7, 90, 4, 160, 6, 80, 5], 0.92, 0);
  pass(86, weight * 0.4, [30, 90, 60, 40, 80, 70], 0.38, 31);
}

// The site's station markers (radius r, in `col`):
// parable (dashed ring + dot), canon (filled), transfer (half), forecast
// (dashed ring), colophon (double ring).
function stationMarker(kind, x, y, r, col = P.ink) {
  const s = r / 10;
  push();
  translate(x, y);
  if (kind === 'canon') { noStroke(); fill(col); circle(0, 0, 2 * r); }
  else if (kind === 'transfer') {
    noStroke(); fill(col); arc(0, 0, 2 * r, 2 * r, -HALF_PI, HALF_PI, PIE);
    noFill(); stroke(col); strokeWeight(2.6 * s); circle(0, 0, 2 * r);
  } else if (kind === 'parable' || kind === 'forecast') {
    noFill(); stroke(col); strokeWeight(2.6 * s);
    drawingContext.setLineDash(kind === 'parable' ? [14 * s, 2 * s, 9 * s, 1.5 * s, 18 * s, 2 * s] : [4.5 * s, 4 * s]);
    circle(0, 0, 2 * r);
    if (kind === 'parable') { drawingContext.setLineDash([]); noStroke(); fill(col); circle(0, 0, 6.4 * s); }
  } else {
    noFill(); stroke(col); strokeWeight(2 * s); circle(0, 0, 1.8 * r);
    strokeWeight(1.6 * s); circle(0, 0, 0.9 * r);
  }
  pop();
}

// The yellow street: a vertical bar from y1 down to y2, drawn on by p.
function street(x, y1, y2, p, w = 10) {
  if (p <= 0) return;
  push(); noStroke(); fill(C.tape); rect(x - w / 2, y1, w, (y2 - y1) * clamp01(p)); pop();
}

// A pill badge like "◐ TRANSFER · ARGUED, NOT SOURCED · ~12 MIN".
function badge(kind, label, x, y, size = 16, col = P.muted) {
  const w = spacedWidth(label.toUpperCase(), size, MONO, 0.16) + size * 3;
  push(); noFill(); stroke(P.rule); strokeWeight(1.5); rect(x, y - size * 1.4, w, size * 2.1, size * 1.05); pop();
  stationMarker(kind, x + size * 1.1, y - size * 0.35, size * 0.42, col);
  kicker(label, x + size * 2, y, size, col);
  return w;
}

// A transcript panel (the site's terminal): `lines` are [time, who, text] with
// who = HUMAN | AGENT | NOTE; the first `chars` characters are shown.
function transcript(x, y, w, title, lines, chars, size = 22) {
  const lh = size * 1.75, h = 70 + lines.length * lh + 24;
  push(); noStroke(); fill(C.terminal); rect(x, y, w, h, 8); pop();
  monoText(title.toUpperCase(), x + 28, y + 44, size * 0.72, C.terminalDim, { spacing: 0.16 });
  let left = Math.max(0, Math.floor(chars));
  lines.forEach(([time, who, s], i) => {
    if (left <= 0) return;
    const ly = y + 70 + (i + 0.7) * lh;
    if (who === 'NOTE') {
      const shown = s.slice(0, left); left -= shown.length;
      italicText(shown, x + 28 + size * 8.6, ly, size * 1.05, C.wasteNote);
      return;
    }
    monoText(time, x + 28, ly, size, C.terminalDim);
    monoText(who, x + 28 + size * 3.6, ly, size, who === 'HUMAN' ? C.voiceHuman : C.voiceAgent, { font: MONO_MED });
    const shown = s.slice(0, left); left -= shown.length;
    monoText(shown, x + 28 + size * 8.6, ly, size, C.terminalInk);
  });
  return h;
}

// A dashboard tile from the site's toy: label, big value, green delta.
function dashTile(x, y, w, h, label, value, delta) {
  push(); fill(C.tile); stroke(C.ruleCool); strokeWeight(1.5); rect(x, y, w, h, 6); pop();
  kicker(label, x + 24, y + 42, 16, C.tileMuted);
  spacedText(value, x + 24, y + h * 0.62 + 18, h * 0.36, C.inkCool, DISPLAY, { spacing: 0.02 });
  // the toy's "▲": drawn, since it isn't in the fonts' latin subset
  push(); noStroke(); fill(C.up); triangle(x + 24, y + h - 23, x + 36, y + h - 23, x + 30, y + h - 34); pop();
  monoText(delta, x + 44, y + h - 22, 16, C.up);
}
