# gemba

The style of https://jdinkla.github.io/go-and-see/ ("Go and See", a walk in
nine stops about the gemba). Tokens come from the site's CSS
(`/go-and-see/_astro/Base.*.css`, its `--color-*` and `--font-*` custom
properties), the chalk circle and station markers from the inline SVGs of
the home and prologue pages, the dashboard colours from the
walk-vs-dashboard toy; all checked against screenshots (2026-10-02).

## Tokens

- **Eras** (the site's `[data-era]` palettes), chosen per scene with
  `SCENES[].era`, blended over the first 0.8 s of a scene; the current
  palette is the global `P` (`P.paper`, `P.surface`, `P.ink`, `P.muted`,
  `P.rule`):
  - `warm` (default; the factory era): paper `#EFE8D8`, surface `#E9E1CD`,
    ink `#26211A`, muted `#5C5342`, rule `#D9CFB8`.
  - `cool` (the digital era): paper `#E7EAEE`, surface `#F2F4F7`, ink
    `#171D25`, muted `#48525E`, rule `#C6CDD6`.
  - `concrete` (the floor itself, the prologue's hero band): concrete
    `#262623`, chalk `#F4F1E6`; muted `#A39E8F` and rule `#45443F` are
    derived, not from the CSS.
- Accents: tape yellow `#EFB70A`, andon red `#C33A2E`.
- Transcripts: terminal `#14181E`, ink `#D7DEE6`, dim `#7C8894`; human
  voice yellow `#EFB70A`, agent voice `#9FB2C4`, waste notes `#C9B25B`.
- Dashboard toy: tile `#FDFDFB`, green deltas `#2E7D4F`, labels `#8F8B7E`.
- Layout: content between `LEFT_X = 240` and `RIGHT_X = 1680`, centre `CX`;
  header 84 px, then the 40 px "YOU ARE HERE" strip (`TOP = 124`).
  In portrait (`format: short`) the margins sit just inside the engine's
  `SAFE` (`LEFT_X = 90`, `RIGHT_X = 910`) and the header starts at
  `SAFE.top` (`TOP = 284`); the centre of the safe column is
  `(LEFT_X + RIGHT_X) / 2`, not `CX`.

## Fonts (vendored in `fonts/`, latin subsets, all SIL OFL 1.1)

- **Barlow Condensed** 700 (`DISPLAY`: headlines, caps, spaced .05em) and
  600 (`UI`: labels, caps, spaced .12em).
- **Spectral** 400 (`BODY`), 400 italic (`ITALIC`: the site's lede and
  asides), 600 (`BODY_SEMI`).
- **IBM Plex Mono** 400 (`MONO`: kickers, caps, spaced .16em) and 500
  (`MONO_MED`).

Each weight/style is its own family name in `fonts.css` ("Barlow Condensed
700", "Spectral Italic", …): p5 1.x can only ask the canvas for
normal/bold/italic, and the engine preloads `STYLE.fonts` by family name.
The latin subsets lack arrows and geometric shapes (`→`, `▲`): write "to",
or draw the shape (as `dashTile` does).

## Motifs and primitives (`style.js`)

| Motif | Function |
|---|---|
| header (`STYLE.brand`, default "GO AND SEE"; a video sets its own name in `scenes.js`; rule) and the dark "YOU ARE HERE" strip: one yellow stop per scene with a `nav`, the current one ringed, its `nav` as label | `drawHeader` (via `STYLE.under`) |
| era paper, blended between scenes | `eraAt`, `P` |
| letter-spaced text (canvas `letterSpacing`, scoped by push/pop) | `spacedText`, `spacedWidth` |
| headline / label / kicker / body / italic text, wrapped paragraphs | `displayText`, `uiText`, `kicker`, `monoText`, `bodyText`, `italicText`, `wrapText`, `paragraph` |
| yellow tape under a headline word (the title's "SEE") | `tapeUnderline` |
| Ohno's chalk circle (two dashed passes, noise-roughened like the SVG's feTurbulence; static, no boil) | `chalkCircle` |
| station markers: parable, canon, transfer, forecast, colophon | `stationMarker` |
| pill badge "◐ STATION 5 · …" | `badge` |
| the yellow street (vertical) | `street` |
| agent transcript panel (human/agent/waste-note lines, typed) | `transcript` |
| dashboard tile from the toy | `dashTile` |

The station markers carry meaning on the site (sourced, argued, forecast):
don't use them as decoration.

Motion: the engine's `fadeUp`; the site itself has no signature animation.
`street` and `transcript` are used by `on-cue-short`, not by `go-and-see`.
