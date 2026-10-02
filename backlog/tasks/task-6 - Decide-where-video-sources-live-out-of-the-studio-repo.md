---
id: TASK-6
title: Decide where video sources live (out of the studio repo)
status: To Do
assignee: []
created_date: '2026-10-02 15:44'
labels: []
dependencies: []
references:
  - videos/
  - studio.py
  - engine/engine.js
  - justfile
priority: medium
type: spike
ordinal: 6000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The studio repo (engine, styles, narrate.py, render.py) currently also holds each video's hand-written sources in `videos/<slug>/` (`script.yaml`, `scenes.js`, `NOTES.md`). Jörn considers videos content, not studio code, and does not want them committed here long-term; generated files already live in `out/<slug>/` (git-ignored) and are copied to `~/drive/projects/ai-generated/movie2/<slug>/` by `just backup`.

Jörn first proposed moving the sources into `out/<slug>/`. Counter-arguments raised on 2026-10-02: (1) `out/` is disposable by design (`just clean`, `rm -rf out`), so it would hold the only working copy of source; (2) `scenes.js` is code that changes in many rounds and needs history/diffs/rollback; (3) scenes call the style's primitives, so style changes need a way to find and re-check every video; (4) the rsync backup overwrites and is not version control.

Options discussed:
A. Separate private repo for video sources (e.g. `movie2-videos`), one folder per video; the studio locates it via a setting such as `VIDEOS_DIR`. Generated files stay in `out/` + drive backup. (Recommended.)
B. The studio keeps one example video (`how-to-make-videos`) so a fresh clone can demo the pipeline; all others live elsewhere (combines with A).
C. Sources in `out/<slug>/`, backed up with the audio; if chosen, rename `out/` (e.g. `work/`) so it is not treated as disposable.

Needs Jörn's decision before implementation; not delegable as written.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Jörn has chosen an option (A, B, C or another) and the decision is recorded in this task
- [ ] #2 Videos other than the kept example (if any) are no longer committed in the studio repo, and their sources are not lost: each has a home with version history or an explicit, documented backup
- [ ] #3 narrate.py, render.py, the engine loader and all just recipes find a video in its new location; `just render <slug>` produces frame-identical output for how-to-make-videos and ai-took-a-different-path before and after the move (compare video frame hashes with ffmpeg framemd5)
- [ ] #4 CLAUDE.md, README.md and skills/make-video/SKILL.md describe where video sources live and how a new video is started
<!-- AC:END -->
