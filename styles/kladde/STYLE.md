# kladde

The style of https://jdinkla.github.io/ (its CSS calls it "KLADDE": a
hand-drawn technical zine). Tokens and SVG shapes come from the site's
`/css/dinkla-25.css`, checked against a screenshot.

## Tokens

- Paper `#FCFCF9` with faint grain (random grey at alpha 13; never cream).
  Ink `#17181A`, body text `#202225`, muted `#4B5563`, faint `#9CA3AF`.
- Accents: teal `#0F766E`, pink `#BE185D`.
- Highlighters: yellow `#FFE34D`, pink `#FF6BAE`, teal `#00C7B7`.
- Layout: content starts at `LEFT_X = 200`; the header has the brand at the
  top left and the nav on the right, above a wavy rule at y = 108. In
  portrait the header moves down by `SAFE.top` and drops the nav (no room);
  no kladde short exists yet, so its portrait look is untested.

## Fonts (vendored in `fonts/`, all SIL OFL 1.1, licences in `fonts/*-OFL.txt`)

- **Excalifont** (taken from the site): display text and
  hand-written notes. It has a single weight; never fake bold.
- **Atkinson Hyperlegible Next** (variable): body text. Its slashed zero is
  intended.
- **Fragment Mono**: code. It has ligatures (`=>` → `⇒`); split such tokens.

## Motifs and primitives (`style.js`)

| Motif | Function |
|---|---|
| highlighter swipe behind words (exact blob paths from the CSS) | `swipe`, `richLine` segments with `hl` |
| wavy marker underline under one display word | `markerUnderline` |
| wobbly ink lines, boiling 6×/s | `roughPath`, `roughCurve` (arrow head), `roughRect`, `curvePts` |
| white panel, pencil shadow, border drawn on | `panel`, `shadowed` |
| teal number blob (`doodle-num`) | `doodleNum`, `BLOB_NUM` |
| taped photo card | `tapedCard(x, y, w, h, angle, inner)` |
| pink hand-written note | `doodleNote` |
| typewriter code card with caret and highlight | `drawCode` |
| header (brand + nav from `SCENES[].nav`) and frame counter | `drawHeader`, `drawCounter` |
| text | `handText`, `sansText`, `monoText` |

The engine's `fadeUp` (fade in while rising 14px) is the site's hero reveal.

The boil (lines re-jitter 6× per second, `boil()` in `style.js`) was approved
by Jörn on the first video; keep it as the default.
