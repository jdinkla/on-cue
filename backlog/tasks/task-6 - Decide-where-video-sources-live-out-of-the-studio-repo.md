---
id: TASK-6
title: Decide where video sources live (out of the studio repo)
status: In Progress
assignee:
  - '@claude'
created_date: '2026-10-02T15:44:00Z'
updated_date: '2026-12-04T10:39:00Z'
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

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Baseline: framemd5 of how-to-make-videos and ai-took-a-different-path rendered with the current code.
2. studio.py: a video is looked up in `videos/<slug>` first, then in `$ON_CUE_VIDEOS_DIR/<slug>`; an explicit path to a video folder also works. `out/<slug>/` stays in the studio.
3. render.py: the HTTP server maps `/videos/<slug>/` to the video folder, so engine/index.html stays unchanged.
4. justfile: `videos` lists both places.
5. Create the videos repo next to the studio (local git repo, no remote), import the three videos, remove them here.
6. Re-render both videos, compare framemd5.
7. Update CLAUDE.md and README.md (skills/make-video/SKILL.md no longer exists).
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Decision (Jörn, 2026-12-04): A+B. The studio keeps `how-to-make-videos` as its example; `ai-took-a-different-path`, `go-and-see` and `go-and-see-short` move to a separate private videos repo that the studio finds through a setting. A new short about the tool itself replaces `go-and-see-short` as the 9:16 example (separate task).
<!-- SECTION:NOTES:END -->
