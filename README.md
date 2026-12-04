# on-cue: a video studio

Narrated explainer videos at 30 fps, drawn with [p5.js](https://p5js.org/)
and rendered by Python (Playwright + ffmpeg): landscape 1920×1080, or 9:16
1080×1920 for YouTube Shorts (`format: short` in a video's `script.yaml`).

**Audio first:** each video's narration is synthesized before anything is
drawn. The measured length of each spoken line sets when its scene starts and
ends, and word times from Whisper trigger the animations within a scene. One
studio makes many videos, and each video picks a visual style.

![A frame of how-to-make-videos: three hand-drawn boxes, p5.js, Python and ffmpeg, joined by arrows into a pipeline that ends in movie.mp4](docs/example-still.jpg)

*A frame of the example video `how-to-make-videos`, rendered in the `kladde` style.*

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

## Your own videos

The studio ships with two examples; your videos are content and live in a
folder of their own, usually a separate repository, one folder per video
(`script.yaml`, `scenes.js`, `NOTES.md`). Tell the studio where:

```sh
echo 'export ON_CUE_VIDEOS_DIR=~/path/to/my-videos' >> .envrc.local   # git-ignored, loaded by .envrc
```

A slug is looked up in `videos/` first, then in `$ON_CUE_VIDEOS_DIR`; a path
to a video folder works too. `just videos` lists both. Generated files stay
in the studio's `out/<slug>/`.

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
videos/<v>/   script.yaml, scenes.js, NOTES.md (the examples; your own live in $ON_CUE_VIDEOS_DIR)
narrate.py    script.yaml -> narration audio + timeline.json
render.py     scenes -> frames -> ffmpeg -> MP4
studio.py     where a video's files live
out/<v>/      narration cache, narration.wav, timeline.json, movie.mp4, stills
examples/     a trimmed timeline.json, to show the format
docs/         the example still above (the one rendered image kept in git)
```

Generated files live in `out/` and are never committed. The backup is
optional: set `ON_CUE_BACKUP_DIR` (e.g. in a git-ignored `.envrc.local`,
which `.envrc` loads) and `just backup` keeps them there. Without a backup,
re-narrating makes a new take with new timings.

Styles: `kladde` (the hand-drawn look of
[jdinkla.github.io](https://jdinkla.github.io/)) and `gemba` (the look of
[Go and See](https://jdinkla.github.io/go-and-see/)). Example videos, both about
this studio itself: `how-to-make-videos` (~35 s, landscape, kladde: frames
and the render pipeline) and `on-cue-short` (~40 s, 9:16, gemba: audio
first).

## Made with AI

This studio is built and operated with Claude Code (Opus 5.5). Claude wrote
the engine, the style, the scripts and the scenes; Jörn Dinkla set the briefs
and reviewed the results. [`CLAUDE.md`](CLAUDE.md) holds the workflow.
Claude can't watch or hear a video, so it checks its work with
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
