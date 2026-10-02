# movie2 — agent guide

A 30-second 1080p30 video about making videos with Opus 5.5, Python and p5.js,
drawn in the style of https://jdinkla.github.io/. The video explains the
pipeline that produced it. This file records what the first session learned,
so the next agent doesn't have to rediscover it.

## Commands

```sh
uv run render.py                      # full movie -> out/movie.mp4 (~85 s for 900 frames)
uv run render.py --stills 0 280 899   # only these frames -> out/stills/frame_NNNN.png
uv run render.py --serve              # live preview at http://127.0.0.1:8000 (space = play/pause, slider = scrub)
```

`out/` is git-ignored. The MP4 is a build artifact; don't commit it.

## How it works

- `sketch/sketch.js` is the p5.js sketch. `render.py` serves `sketch/` over a
  local HTTP server, opens `index.html?render` in headless Chromium through
  Playwright, and for each frame `n` calls `renderFrame(n)` and then `grab()`.
  `grab()` returns `canvas.toDataURL('image/png')`. Python decodes the base64
  and writes the PNG bytes to ffmpeg's stdin (`-f image2pipe -c:v png`), which
  encodes `libx264 -crf 18 -pix_fmt yuv420p -movflags +faststart`.
- **Time comes only from `frame`.** Never use `millis()` or `frameCount` for
  animation. Use `t = frame / FPS`. This is what makes the render deterministic:
  a slow frame grab can't cause stutter. The line wobble ("boil") also reads
  `frame` (`Math.floor(frame / 5)`).
- Serve over HTTP, not `file://`: fonts and scripts load reliably that way.
  `serve(0)` picks a free port.
- `pixelDensity(1)` plus a 1920×1080 viewport with `device_scale_factor=1`
  makes the canvas exactly the video size.
- **Wait for fonts.** The sketch sets `window.ready = true` only after
  `document.fonts.load()` has resolved for all three families, and `render.py`
  waits for that with `wait_for_function`. Without this, the first frames
  render in fallback fonts.
- In p5 1.x, `redraw()` runs synchronously, so evaluating `renderFrame(n)` and
  then `grab()` is safe. `noLoop()` in `setup()` still draws once; that's fine.
- `push()`/`pop()` wrap `drawingContext.save()`/`restore()`, so `globalAlpha`,
  `clip()`, shadows and `setLineDash` set inside a push/pop stay scoped to it.
  The `fadeUp`, `swipe`, `shadowed` and `panel` helpers rely on this.
- Everything is vendored (fonts, `p5.min.js` 1.11.13), so renders work offline
  and come out identical every time. I chose p5 1.x over 2.x (2.3.4 at the
  time) on purpose, because I know the 1.x API far more reliably. Only upgrade
  if you need a 2.x feature, and re-check the stills afterwards.

## Timeline structure

`SCENES` in `sketch.js` holds `{start, end, nav, draw}`; times are in seconds.
Each `draw(l)` gets the scene-local time `l`. The building blocks:

- `at(l, start, dur)` gives an eased 0→1 progress value.
  `fadeUp(p, fn)` is the homepage reveal: fade in while rising 14px.
- Each scene fades out over its last 0.4 s. The final scene doesn't, so the
  video ends on a still frame.
- To change the length, edit `SECONDS`. `TOTAL` and `render.py` follow
  automatically through `window.MOVIE`.

## Visual style (taken from the site's `/css/dinkla-25.css`, "KLADDE")

- Paper `#FCFCF9` with faint grain (never cream). Ink `#17181A`, body text
  `#202225`, muted `#4B5563`. Accents: teal `#0F766E`, pink `#BE185D`.
  Highlighters: yellow `#FFE34D`, pink `#FF6BAE`, teal `#00C7B7`.
- Fonts: **Excalifont** for display and hand-written notes; it has a single
  weight, so never fake bold. **Atkinson Hyperlegible Next** for body text; its
  zero has a slash, which is intended. **Fragment Mono** for code.
- Motifs, all reproduced in the sketch: highlighter swipes (the exact SVG blob
  paths copied from the CSS), a wavy rule under the header, panels with wobbly
  borders and a pencil shadow, teal number blobs (`doodle-num`), a taped photo,
  pink hand-written doodle notes with arrows, and a pink rubber-stamp colophon.
  A marker underline goes under one display word at a time.

## Gotchas hit in this session

- **Playwright version ↔ browser build.** The Python `playwright` package pins
  one specific Chromium build. After installing or upgrading it, run
  `uv run playwright install --only-shell chromium` (about 94 MB). Otherwise
  `launch()` fails with "Executable doesn't exist".
- **Fragment Mono ligatures.** Canvas 2D has no switch for turning ligatures
  off, so `=>` renders as `⇒`. Inserting a zero-width non-joiner did **not**
  help. What works is drawing `=` and `>` as separate tokens, i.e. separate
  `text()` calls. Watch for this with other operators too (`->`, `!=`, `<=`).
- **Layout collisions.** Display text at 150–170px is wider than you'd guess.
  Measure with `textWidth` and check stills before placing things next to it.
- **The Playwright MCP tool** saves screenshots only inside the project root,
  under `.playwright-mcp/`. That folder is git-ignored; delete it when done.
- Every `uv` call prints a `VIRTUAL_ENV=… does not match` warning. It comes
  from the user's shell environment and is harmless; filter it out with grep.

## Checking your work

I can't watch a video. What I can do is look at frames:

1. `uv run render.py --stills …` at frames chosen per scene: the moment
   elements enter, mid-scene, and the last frame (899). Read the PNGs.
2. After a full render, build a contact sheet from the **encoded** MP4. It
   catches encoding problems and broken transitions:
   ```sh
   ffmpeg -y -i out/movie.mp4 -vf "fps=1,scale=384:-1,tile=6x5:padding=4:color=gray" -frames:v 1 out/contact.png
   ```
3. Check frame count, duration and pixel format with `ffprobe`.

Stills only catch problems with layout, overflow, fonts and colors. Timing,
reading time and smoothness need a human. Say so plainly; don't claim motion
was checked.

## Open points (not yet judged by the user)

- **Pacing.** The pink notes in the code scene (appearing at 4.2 s of 5.5 s)
  and the loop scene (at 2.4 s of 4 s) leave only about 1.2 s of reading time.
  Shortening the pipeline scene would free up time.
- **Boil.** The lines re-jitter 6× per second. That could look charming or
  nervous; the user has to decide.
- No audio and no README yet.
