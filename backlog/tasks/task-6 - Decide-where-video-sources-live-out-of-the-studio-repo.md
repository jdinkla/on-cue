---
id: TASK-6
title: Decide where video sources live (out of the studio repo)
status: Done
assignee:
  - '@claude'
created_date: '2026-10-02T15:44:00Z'
updated_date: '2026-12-04T11:49:29Z'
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
- [x] #1 Jörn has chosen an option (A, B, C or another) and the decision is recorded in this task
- [x] #2 Videos other than the kept example (if any) are no longer committed in the studio repo, and their sources are not lost: each has a home with version history or an explicit, documented backup
- [x] #3 narrate.py, render.py, the engine loader and all just recipes find a video in its new location; `just render <slug>` produces frame-identical output for how-to-make-videos and ai-took-a-different-path before and after the move (compare video frame hashes with ffmpeg framemd5)
- [x] #4 CLAUDE.md, README.md and skills/make-video/SKILL.md describe where video sources live and how a new video is started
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

Implemented 2026-12-04 (uncommitted in the studio working tree; waiting for Jörn to ask for the commit, so AC #2 stays open).
- Setting: `ON_CUE_VIDEOS_DIR` (in `.envrc.local`). A slug is looked up in `videos/` first, then there; a path to a video folder also works. `out/<slug>/` stays in the studio.
- render.py serves `/videos/<slug>/` from the video folder, so engine/index.html is unchanged.
- Videos repo: `/Volumes/JD/repositories/on-cue-videos`, local git repo with one signed import commit, no remote yet (no off-machine copy besides the on-cue history up to 074d96a).
- Verification: framemd5 of full renders before and after the move is identical for how-to-make-videos (1065 frames) and ai-took-a-different-path (2502 frames). `just videos` lists all four. narrate.py without API keys reports every cue cached for the three moved videos and rewrites timeline.json and narration.wav byte-identically. `just verify go-and-see-short` passes (worst offset 0.04 s).
- AC #4: skills/make-video/SKILL.md was removed in 074d96a; CLAUDE.md and README.md are updated. The README still is now a frame of how-to-make-videos.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Option A+B. The studio finds videos in `videos/` (its examples) and then in `$ON_CUE_VIDEOS_DIR`; a path to a video folder also works; `out/<slug>/` stays in the studio. The three content videos moved to the local repo `/Volumes/JD/repositories/on-cue-videos` (one signed import commit, no remote yet) and were removed here in 9a335b0. Verified: full renders of how-to-make-videos and ai-took-a-different-path are frame-identical before and after (framemd5); narrate reuses every cached cue for the moved videos; `just verify go-and-see-short` passes. Follow-up for Jörn: give the videos repo a remote, and set `ON_CUE_VIDEOS_DIR` on the Mac mini.
<!-- SECTION:FINAL_SUMMARY:END -->
