# on-cue: a video studio

Narrated explainer videos at 30 fps, drawn with [p5.js](https://p5js.org/)
and rendered by Python (Playwright + ffmpeg): landscape 1920×1080, or 9:16
1080×1920 for YouTube Shorts (`format: short` in a video's `script.yaml`).

**Audio first:** each video's narration is synthesized before anything is
drawn. The measured length of each spoken line sets when its scene starts and
ends, and word times from Whisper trigger the animations within a scene. One
repo holds many videos, and each video picks a visual style.

![Last frame of ai-took-a-different-path: a hand-drawn 2016 checklist of six claims about AI, each marked with its 2025 verdict](docs/example-still.jpg)

*The last frame of `ai-took-a-different-path`, rendered in the `kladde` style.*

## How it works

1. `script.yaml` holds the narration, one cue per scene.
2. `narrate.py` synthesizes each cue (via [ttspy](https://github.com/jdinkla/ttspy)),
   transcribes it back with Whisper for word times, and writes `timeline.json`
   (format: [`examples/timeline.json`](examples/timeline.json)).
3. `scenes.js` draws each scene with p5.js. Reveals are anchored to spoken
   words (`said(scene, 'word')`), never to hard-coded seconds.
4. `render.py` steps a headless Chromium frame by frame, grabs the canvas, and
   pipes the PNGs into ffmpeg together with the narration. The result is an MP4.

Time comes only from the frame number, so a render is deterministic: the same
inputs give the same frames.

## Requirements

- [uv](https://docs.astral.sh/uv/) (Python ≥ 3.12), [just](https://just.systems/), ffmpeg
- For narration only: `OPENAI_API_KEY` (TTS and Whisper). `.envrc` loads it
  from gopass via [direnv](https://direnv.net/). Rendering needs no keys.

## Quick start

```sh
just install                      # uv sync + headless Chromium for Playwright
just restore how-to-make-videos   # optional: get audio + timeline from your backup, if you have one
just narrate how-to-make-videos   # only changed cues hit the API
just render  how-to-make-videos   # -> out/how-to-make-videos/movie.mp4
just preview how-to-make-videos   # http://127.0.0.1:8000, scrubber, no sound
```

`just --list` shows all commands. Each takes the video slug as its first
argument.

| Command | What it does |
|---|---|
| `videos` | List videos and their styles |
| `narrate`, `render`, `build` | Narration, movie, or both |
| `preview`, `open` | Live preview in the browser; open the rendered MP4 |
| `stills`, `sheet` | Render every 30th frame as PNG; tile them into one sheet |
| `verify` | `probe` (streams, duration) + `sync` (speech vs. cue starts) + `contact` (1 fps sheet) |
| `clean` | Remove renders, keep the paid-for narration cache |
| `backup`, `restore` | Optional: copy `out/<video>/` to `$ON_CUE_BACKUP_DIR/<video>/` and back |

## Layout

```
engine/       playback, timeline, said(), reveals, scrubber; vendored p5 1.11.13
styles/<s>/   style.js (tokens, drawing primitives), fonts, STYLE.md
videos/<v>/   script.yaml, scenes.js, NOTES.md
narrate.py    script.yaml -> narration audio + timeline.json
render.py     scenes -> frames -> ffmpeg -> MP4
studio.py     where a video's files live
skills/       the make-video skill for Claude Code
out/<v>/      narration cache, narration.wav, timeline.json, movie.mp4, stills
examples/     a trimmed timeline.json, to show the format
docs/         the example still above (the one rendered image kept in git)
```

Generated files live in `out/` and are never committed. The backup is
optional: set `ON_CUE_BACKUP_DIR` (e.g. in a git-ignored `.envrc.local`,
which `.envrc` loads) and `just backup` keeps them there. Without a backup,
re-narrating makes a new take with new timings.

Existing: styles `kladde` (the hand-drawn look of
[jdinkla.github.io](https://jdinkla.github.io/)) and `gemba` (the look of
[Go and See](https://jdinkla.github.io/go-and-see/)), and three videos:
`how-to-make-videos` (~35 s, about this studio itself; the first example, not
a dependency) and `ai-took-a-different-path` (~83 s, explains
[an article](https://jdinkla.github.io/science/2025/12/30/ai-took-a-different-path.html)
about six AI predictions from 2016), and `go-and-see` (~68 s, gemba, a
trailer for the walk) with its ~41 s YouTube Short `go-and-see-short`.

## Made with AI

This studio is built and operated with Claude Code (Opus 5.5). Claude wrote
the engine, the style, the scripts and the scenes; Jörn Dinkla set the briefs
and reviewed the results. The `make-video` skill in `skills/` drives the
workflow. Claude can't watch or hear a video, so it checks its work with
stills, contact sheets, ffprobe, audio-sync measurement and Whisper
transcripts. Timing feel and voice quality are judged by a human.

[`CLAUDE.md`](CLAUDE.md) is the detailed guide: the engine contract, how to
make a new video or style, and the gotchas found so far. Open work is tracked
on a [Backlog.md](https://github.com/MrLesk/Backlog.md) board
(`backlog task list --plain`).

## License

[MIT](LICENSE), for everything written here: code, styles, scripts and scenes.

Vendored third-party files keep their own licences:

| What | Where | Licence |
|---|---|---|
| [p5.js](https://p5js.org/) 1.11.13 | `engine/vendor/p5.min.js` | LGPL 2.1 (`engine/vendor/p5-LICENSE.txt`) |
| Excalifont, Atkinson Hyperlegible Next, Fragment Mono | `styles/kladde/fonts/` | SIL OFL 1.1 (`*-OFL.txt` next to each font) |
| Spectral, Barlow Condensed, IBM Plex Mono | `styles/gemba/fonts/` | SIL OFL 1.1 (`*-OFL.txt` next to each font) |
