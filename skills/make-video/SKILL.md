---
name: make-video
description: Make a narrated explainer or animated video with Jörn's video studio (p5.js scenes, TTS voice-over that sets the timing, rendered to MP4 with Python, Playwright and ffmpeg). Use whenever the user wants to create, extend, re-render, re-voice or restyle a video, an animated explainer, a motion-graphics clip, a talking-head-free tutorial video, or "a video about X", even if they don't mention p5.js, the studio, or on-cue. Also use when they ask how the video pipeline works or want a new visual style for videos.
---

# Make a video

Videos are made in the **video studio** repo: `/Users/jdinkla/repositories/on-cue`
(GitHub: `jdinkla/on-cue`). Work there, whatever folder this session started in;
a new video is a new folder `videos/<slug>/` in that repo, not a new project.

## First: load the studio's own guide

Read `/Users/jdinkla/repositories/on-cue/CLAUDE.md` before doing anything else,
then run `just --list` in the repo. The guide is the single source of truth:
layout, the engine contract, audio-first timing, rendering, checks and the
problems already solved. This skill only gives the workflow. If the two ever
disagree, the guide wins, because it is updated with every video.

Also read the notes next to what you'll touch: `styles/<style>/STYLE.md` for
the look, and `videos/<slug>/NOTES.md` when changing an existing video.

## Workflow

Audio first: the narration is produced before anything is drawn, and its
measured timing drives the visuals. Writing scenes before the narration exists
means guessing at timing, and that is the rework this studio exists to avoid.

1. **Pin the brief with the user**: topic, audience, length, format
   (landscape, or a 9:16 `short`; a short is its own video), perspective
   (first or third person, when the video is about someone's own text), and style
   (`just videos` lists existing videos and their styles; `ls styles/`). These
   are the user's decisions; ask rather than guess. A new style is a project
   of its own (see "Making a new style" in the guide), so say so if one is
   needed.
2. **Write `videos/<slug>/script.yaml`**: one cue per scene, text spelled for
   speech, at about 2.6 words per second. Show the user the spoken text
   before synthesizing; it is cheap to change now and it sets the pacing for
   everything after.
3. **`just narrate <slug>`** (only changed cues cost API calls), then compare
   cue durations with how much each scene must show. Fix crowding with
   `pause_after_s` or the script, not with faster animation.
4. **Write `videos/<slug>/scenes.js`**: scenes in cue order, reveals anchored
   with `said(scene, 'word')` (Whisper's spelling, e.g. "P5", "FFmpeg").
5. **Review stills, then render**: `just stills <slug>` + `just sheet <slug>`,
   read the images, fix; then `just render <slug>` and `just verify <slug>`.
6. **Hand over honestly**: say what was checked (layout via stills, streams,
   audio sync) and what wasn't. You can't watch or hear the result: timing
   feel, voice quality and smoothness are the user's call.
7. **Leave the studio smarter**: anything specific to this video goes in its
   `NOTES.md`, style findings go in `STYLE.md`, and general lessons go in
   `CLAUDE.md`. Commit only when the user asks.

## Ground rules

- Animation time comes only from the frame number, never the clock; numbers
  shown on screen (length, frame counts) are computed, not typed.
- API keys come from gopass via the repo's `.envrc` (direnv). Never print the
  resolved environment.
- Narration audio costs money and is cached under `out/<slug>/narration/`;
  don't delete it (`just clean` keeps it).
- Generated files (audio, `timeline.json`, renders) live in `out/<slug>/` and
  are never committed. Where a backup is configured (`ON_CUE_BACKUP_DIR`):
  on a fresh clone, `just restore <slug>` before narrating; after a finished
  video, `just backup <slug>`.
