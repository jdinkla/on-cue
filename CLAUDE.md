# Video studio — agent guide

Narrated 1080p30 explainer videos, drawn with p5.js and rendered by Python
(Playwright + ffmpeg). **Audio first:** each video's narration is synthesized
before anything is drawn, and its timing drives the visuals. One repo, many
videos, swappable styles. This file holds what earlier sessions learned, so
the next agent doesn't have to rediscover it.

## Layout

```
engine/            engine.js (playback, timeline, said(), reveals, scrubber), index.html, vendor/p5.min.js
styles/<style>/    style.js (tokens, STYLE hooks, drawing primitives), fonts.css, fonts/, STYLE.md
videos/<slug>/     script.yaml (style + narration cues), scenes.js, NOTES.md   (the examples)
narrate.py         script.yaml -> narration audio + timeline.json   (ttspy TTS, Whisper word times)
render.py          scenes -> frames -> ffmpeg -> MP4 with narration (Playwright, headless Chromium)
studio.py          where a video's files live (shared by both)
out/<slug>/        narration segments + cache, narration.wav, timeline.json, movie.mp4, stills
examples/          timeline.json: the first two cues of a real timeline, to show the format
```

Existing styles: `kladde` (jdinkla.github.io) and `gemba`
(jdinkla.github.io/go-and-see).

**Where videos live.** This repo holds the studio and its examples only:
`videos/how-to-make-videos` (landscape, kladde; the first example; nothing
may depend on it) and `videos/on-cue-short` (9:16, gemba; about audio
first). Every other video is content and lives outside, in the
folder named by `ON_CUE_VIDEOS_DIR` (set in `.envrc.local`, git-ignored),
usually its own repository with one folder per video. A slug is looked up
in `videos/` first, then there; a path to a video folder also works.
`just videos` lists both. `out/<slug>/` is always in this repo, wherever
the sources are. Below, `videos/<slug>` stands for either place. Check
whether `ON_CUE_VIDEOS_DIR` is set before concluding a video does not exist.

Jörn's own videos (`ai-took-a-different-path`, `go-and-see`,
`go-and-see-short`) moved out on 2026-12-04; mentions of them below are
history, not files in this repo. After changing a style or the engine,
re-check the videos outside too (hash stills before and after): they call
the style's primitives.

## Commands

`just --list` shows the shortcuts: `narrate`, `render`, `build`, `preview`, and
for review `stills`, `sheet`, `verify` (`probe` + `sync` + `contact`), and
`backup`/`restore`. Each takes the video as its first argument.

**Generated files are never committed.** Everything `narrate.py` and
`render.py` write, `timeline.json` included, lives in `out/<slug>/`.
`just backup <slug>` copies it (minus stills) to
`$ON_CUE_BACKUP_DIR/<slug>/`; `just restore <slug>` copies
it back, e.g. on a fresh clone. The backup is optional and per machine:
`ON_CUE_BACKUP_DIR` is set in `.envrc.local` (git-ignored, loaded by
`.envrc`); where it is unset, both commands stop with a message. Check
that it is set before relying on it. The backup is where the paid-for audio and
its matching timeline survive: re-narrating makes a new take with new timings.

Underneath:

```sh
uv run narrate.py videos/<slug>                   # only changed cues hit the API; fully cached runs need no keys
uv run render.py videos/<slug>                    # -> out/<slug>/movie.mp4 (~100 s for ~1000 frames)
uv run render.py videos/<slug> --stills 0 280 899 # -> out/<slug>/stills/frame_NNNN.png
uv run render.py videos/<slug> --every 30         # every 30th frame plus the last (`just stills`)
uv run render.py videos/<slug> --serve            # preview with scrubber (space = play/pause), no sound
```

API keys (`OPENAI_API_KEY` for TTS and Whisper; ElevenLabs/Google for other
voices) come from `.envrc`, loaded by direnv (`direnv allow` once). It holds
no secrets: each key is fetched from gopass (`$(gopass show shared/tcp26/...)`),
the same as in ttspy, so it is committed. Never print the *resolved*
environment. For a one-off command without the direnv hook, use
`direnv exec . <cmd>`.

## Making a new video

1. **Pin the brief** with the user: where it lives (an example for this
   repo, or content for `ON_CUE_VIDEOS_DIR`; content is the default),
   topic, audience, length, format
   (landscape, or a 9:16 `short`; a short is its own video), style
   (existing, or a new one; see below), and perspective: when the video is
   about a person's own text, the synthetic voice speaks in the third person
   unless the user decides otherwise. Ask; don't guess. For a video about an
   existing text, read the full source (e.g. `curl` and extract the article
   body), not a summary; examples you invent to illustrate it go in `NOTES.md`.
2. `videos/<slug>/script.yaml`: `style:`, optional `format: short`, a `voice:` block, and one cue per
   scene: `id`, `text` (spelled for speech: "p five J S", "F F mpeg"),
   optional `caption` (written form), `prompt` (delivery hint) and
   `pause_after_s`. Budget about 2.6 spoken words per second for nova,
   2.1 for sage (measured); a new voice's rate is unknown until narrated.
   To choose a voice, synthesize one cue in a few voices with ttspy's
   `TTSClient(provider).generate_audio(text, voice_id=…, model_id=…,
   output_format="wav", prompt=…)` (`.audio_data` is the WAV), save to the
   scratchpad, and let the user play them (`afplay`). Show the user the
   spoken text before synthesizing: it is cheap to change now, and it sets
   the pacing for everything after.
3. `uv run narrate.py videos/<slug>` gives the real durations and word times.
   Check the cue lengths against how much each scene has to show *before*
   drawing anything. A crowded scene gets a longer pause, not faster animation.
4. `videos/<slug>/scenes.js`: `SCENES = [{id, nav, draw(l, scene)}]` in cue
   order (ids must match), with reveals anchored via `said(scene, 'word')`.
5. Render stills, review, fix; then the full render; then the checks below.
6. Write down what is specific to this video in `videos/<slug>/NOTES.md`, and
   what is general in this file.

## Making a new style

What worked for `kladde` and `gemba`: fetch the reference's CSS and take
screenshots (the repo's own Playwright: `uv run python` with
`sync_playwright`, saved to the scratchpad), then write down tokens
(colours, fonts and their weights; CSS custom properties like `--color-*`
are the best source), motifs (borders, highlights, rules, decorations,
inline SVGs) and motion (reveal easing), and reuse exact assets where
possible (SVG paths, dash arrays). Vendor the fonts with their licences
(Google Fonts: request the css2 URL with a browser User-Agent to get woff2,
keep the `latin` subset, licence from `github.com/google/fonts/ofl/<name>/`)
and record the result in `STYLE.md`.

A style may also define `SCENES[].<field>` it reads itself (`gemba` reads
`era`): the engine passes scenes through untouched. For a setting of the
whole video, the style puts a default on `STYLE` and `scenes.js` assigns it
(`gemba`: `STYLE.brand = 'ON CUE'`, the name in the header).

A style is `styles/<name>/style.js` + `fonts.css` + `fonts/`. Its contract
with the engine is only `STYLE = { fonts, setup(), paper(), under(t), over(t) }`;
everything else (`C`, text helpers, primitives) is between the style and the
scenes that use it. **Scenes written for one style call that style's
primitives**, so switching an existing video to another style means porting
its scenes, unless the new style provides functions with the same names.

## The engine contract

- `engine/index.html?video=<slug>&style=<name>&format=<format>[&render]` loads, in order:
  p5, `engine.js`, `styles/<name>/style.js` and `fonts.css`, then
  `videos/<slug>/scenes.js` (via `document.write`, so it all runs before p5
  starts on window load). `render.py`'s server answers `/videos/<slug>/`
  from the video's folder, wherever it lives, so the URL is the same for
  videos outside the repo. All classic scripts share global scope, as p5
  global mode requires.
- The engine provides `W`, `H`, `SAFE`, `FORMAT`, `FPS`, `SECONDS`, `TOTAL`,
  `frame`, `TIMELINE`, `said()`, `activeScene(t)`, `at()`, `easeOut`,
  `easeInOut`, `clamp01`, `fadeUp()` and `pad()`.
- **Format** is a property of the video: `format:` in `script.yaml`,
  `landscape` (default, 1920×1080) or `short` (1080×1920, YouTube Shorts).
  `render.py` passes it in the URL and sizes the viewport from it; the
  engine sets `W`, `H` and `SAFE` (the margins a platform's overlays cover:
  all 0 in landscape; for shorts top 160, right 140, bottom 420, left 60,
  rough values from common guidance, not measured) before style and scenes
  load. Sizes live in `FORMATS` in both `engine.js` and `studio.py`;
  `render.py` stops if they disagree. There is no command-line override on
  purpose: scenes are laid out for one format, so a short is its own video
  (e.g. `go-and-see-short`), not a re-render. Styles lay out their chrome
  from `W`, `H` and `SAFE`; landscape output stayed byte-identical when
  this was introduced (33 sampled stills, 11 per video).
- **Time comes only from `frame`.** Never use `millis()` or `frameCount`; use
  `t = frame / FPS`. This is what makes rendering deterministic: a slow frame
  grab can't cause stutter. Hand-drawn wobble ("boil") also reads `frame`.
- Each scene starts at its cue and ends where the next cue starts. It fades
  out over its last 0.4 s, except the final scene. `SECONDS`/`TOTAL` come
  from `timeline.json`: never hard-code length or frame counts, and compute
  on-screen numbers from them.
- `said(scene, word, nth)` returns the scene-local second at which the word
  is spoken. It matches **Whisper's spelling** ("P5", "FFmpeg", "30", "MP4"),
  ignoring case and punctuation. A miss returns 0 (the reveal shows at
  scene start) and logs a console warning; `render.py` prints it and exits
  non-zero after writing its output. Stills only catch misses in the frames
  they draw. Whisper's times are approximate (±0.1–0.2 s): fine for
  starting animations, not for lip-sync.
- Seeds (`noiseSeed(8)`, `randomSeed(8)`) are set before `STYLE.setup()`;
  keep that order, or the paper grain changes.

## Audio first (narrate.py)

`narrate.py` is a thin adapter. Synthesis lives in ttspy (`synthesize_script`,
git dependency pinned to tag `v0.2.0`, github.com/jdinkla/ttspy);
Whisper word times and `timeline.json` live here.

- ttspy synthesizes each cue on its own, so durations are measured, not
  estimated. Neighbouring text is passed along for prosody (used by ElevenLabs).
- ttspy trims leading and trailing silence (-45 dBFS, 40 ms margin), so
  `pause_after_s` is the gap you actually hear. Before trimming, gaps varied
  by up to 0.65 s. ttspy reports how much it cut from each cue's start;
  `narrate.py` subtracts that from the Whisper word times.
- ttspy caches segments as `out/<slug>/narration/<nn>-<id>-<hash>.wav`; the
  hash covers what was sent (provider, model, voice, text, prompt). Their
  Whisper words are cached next to them as `.words.json` (removed with a stale
  segment). Changing only pauses or captions costs nothing. The naming is a
  compatibility contract with ttspy: changing it there re-synthesizes every
  cue, and new audio shifts every timeline.
- `timeline.json` and `narration.wav` belong together: the timings were
  measured from that audio. Both live in `out/<slug>/` and travel together
  through `just backup`/`just restore`. Without `narration.wav`, `render.py`
  renders silently and warns.
- The output format must be WAV: `format:` in the `voice:` block, default
  `wav` (OpenAI). For ElevenLabs set `format: wav_24000`; `wav_44100` is
  refused below its Pro tier (checked 2026-10-02).

## How rendering works (render.py)

- `render.py` serves the repo root over HTTP (`file://` breaks font and
  script loading) and drives headless Chromium with a viewport of the
  video's format (1920×1080 or 1080×1920) at
  `device_scale_factor=1` (`pixelDensity(1)` in the engine). It waits for
  `window.ready`, which is set after the timeline and every font in
  `STYLE.fonts` have loaded; otherwise the first frames use fallback fonts.
- For each frame: `renderFrame(n)`, then `grab()` (`canvas.toDataURL`, PNG).
  The bytes go to ffmpeg's stdin (`image2pipe`), with the narration as the
  second input: `libx264 -crf 18 -pix_fmt yuv420p`, AAC 192k, `+faststart`.
- p5 1.11.13 is vendored on purpose; I know the 1.x API far more reliably
  than 2.x. In 1.x, `redraw()` is synchronous, and `push()`/`pop()` wrap
  `save()`/`restore()`, so `globalAlpha`, clips, shadows and line dashes stay
  scoped.

## Checking your work

I can't watch or hear a video. What I can check:

0. **The transcript of every cue** right after narrating: TTS sometimes
   drops a word ("Watch." went missing once) or slurs one (Whisper heard
   "Wequen" for "work went"). Compare Whisper's words with the cue text.
   To re-roll one cue, delete its cached `out/<slug>/narration/<nn>-<id>-*`
   files and narrate again: only that cue is synthesized, as a new take.

1. **Stills** at chosen frames: when elements enter, mid-scene, the last
   frame. Read the PNGs. A tiled sheet of many stills is a quick first pass:
   `ffmpeg -pattern_type glob -i 'out/<slug>/stills/*.png' -vf "scale=480:-1,tile=4x5" -frames:v 1 sheet.png`.
   For a short, tint the unsafe margins to see what YouTube will cover:
   prefix the filter with `drawbox=x=0:y=0:w=1080:h=160:color=red@0.25:t=fill,drawbox=x=940:y=0:w=140:h=1920:color=red@0.25:t=fill,drawbox=x=0:y=1500:w=1080:h=420:color=red@0.25:t=fill,drawbox=x=0:y=0:w=60:h=1920:color=red@0.25:t=fill,`.
2. **The encoded MP4**: a contact sheet at 1 fps (`fps=1,scale=384:-1,tile=6x5`)
   and `ffprobe` for streams, frame count and duration.
3. **Sync**: speech onsets in the MP4 (`silencedetect=noise=-45dB:d=0.45` on
   the audio stream) should match the cue `start_s` values. Last measured:
   within 0.04 s.
4. **Pronunciation**: transcribe the cues back with Whisper and compare.
   That shows the words are recognisable, not that they sound good.
5. **Refactors**: hash stills before and after (`shasum`). The engine/style/
   video split was verified this way: 213 of 213 sampled frames identical.

Timing feel, voice quality and smoothness need a human. Say so plainly.

## Gotchas

- **Playwright version ↔ browser build.** The `playwright` package pins one
  Chromium build. After installing or upgrading it, run
  `uv run playwright install --only-shell chromium` (~94 MB).
- **Mono-font ligatures.** Canvas 2D can't turn ligatures off: Fragment Mono
  draws `=>` as `⇒`. A zero-width non-joiner does **not** help; draw the
  characters as separate tokens (separate `text()` calls).
- **Font weights in p5 1.x**: `textStyle` only gives normal/bold/italic, and
  the engine preloads `STYLE.fonts` by family name. Give every weight or
  style its own family name in `fonts.css` ("Spectral Italic", "Barlow
  Condensed 700"), as `gemba` does.
- **Letter spacing** works: set `drawingContext.letterSpacing = '4px'`
  inside push/pop (Chromium canvas); `textWidth` includes it.
- **Latin font subsets** lack arrows and shapes (`→`, `▲`, `✓`): the
  fallback font renders them in a different face. Write words or draw shapes.
- **A layout change that is identical in landscape** can still be wrong in
  portrait: the hash check proves landscape didn't move, not that the new
  path works. `gemba`'s strip label sat on its last stop in portrait
  because one coordinate kept a landscape constant. Look at portrait stills.
- **Big display text** is wider than you'd guess. Measure with `textWidth`
  and check stills before placing anything next to it.
- **A reveal on a cue's last words** is gone at once: the scene fades over
  its last 0.4 s. Check the 1 fps contact sheet for things that show in only
  one tile, and lengthen `pause_after_s` (free: the cue stays cached).
- **A scene's opening can be empty** when its reveals wait for late words.
  Look at the first seconds of each scene, not only its last frame.
- **Develop without direnv**: if `direnv exec .` says `.envrc` is blocked,
  don't approve it yourself; ask Jörn to run `just narrate <slug>` (direnv
  works in his terminal). Fully cached runs need no keys.
- **On-screen facts must match the render**: "30 seconds" or "900 frames"
  in text become wrong once the audio sets the length. Compute them.
- **Playwright MCP screenshots** can only be saved under the project root
  (`.playwright-mcp/`, git-ignored). Delete it when done.
- `uv` prints `VIRTUAL_ENV=… does not match` in every call. It comes from the
  user's shell and is harmless; filter it with grep.
- zsh expands `=word` in commands: `echo ======` fails. Use other separators.

## Open work

Tracked on the Backlog.md board (`backlog task list --plain`), not here.

<!-- BACKLOG.MD GUIDELINES START -->
<!-- backlog.md-instructions-version: 1.52.0 -->
<CRITICAL_INSTRUCTION>

## Backlog.md Workflow

This project uses Backlog.md for task and project management.

**At the beginning of each conversation in this project, run `backlog instructions overview` before answering or taking action. Re-read it only if you have not read it yet in the current conversation.**

Use the overview to decide whether to search, read, create, or update Backlog tasks.

Before task lifecycle actions, read the matching detailed guide:
- `backlog instructions task-creation` before creating or splitting tasks
- `backlog instructions task-execution` before planning, changing status or assignee, adding a plan or implementation notes, or implementing task work
- `backlog instructions task-finalization` before checking acceptance criteria, writing final summaries, or moving tasks to terminal statuses

Use `backlog <command> --help` before running unfamiliar commands. Help shows options, fields, and examples.

Do not edit Backlog task, draft, document, decision, or milestone markdown files directly. Use the `backlog` CLI so metadata, relationships, and history stay consistent.

</CRITICAL_INSTRUCTION>
<!-- BACKLOG.MD GUIDELINES END -->
