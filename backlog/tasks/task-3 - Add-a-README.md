---
id: TASK-3
title: Add a README
status: Done
assignee:
  - '@claude'
created_date: '2026-10-02 13:21'
updated_date: '2026-10-02 15:51'
labels: []
dependencies: []
references:
  - CLAUDE.md
priority: low
type: docs
ordinal: 3000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The repo has no README. CLAUDE.md is written as an agent guide, so a human opening the repo on GitHub has no short entry point that says what the studio is and how to render a video.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 README says what the studio does and shows one rendered example (still or link)
- [x] #2 README lists prerequisites (uv, just, ffmpeg, direnv/gopass for keys) and the commands to render an existing video
- [x] #3 README points to CLAUDE.md for details instead of duplicating it
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. README.md written and committed (4aa5c1d), later updated for backup/restore and examples/.
2. Close AC #1: add one rendered example still. Generated files are not committed in this repo, so commit a single curated, downscaled still under docs/ as documentation, and show it in README.
3. Verify all three ACs against README.md.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
README.md added in 4aa5c1d; updated for backup/restore and examples/ in the timeline move; example still added in 8a404f3 as docs/example-still.jpg (1280x720 JPEG, 111 KB; a PNG was 760 KB because of the paper grain). This is the one rendered image kept in git, as documentation; all other generated files stay in out/.
Verification: README line 11 embeds docs/example-still.jpg (file exists); prerequisites uv, just, ffmpeg, direnv/gopass at lines 31-34; render commands at 40-42; points to CLAUDE.md at line 93 instead of duplicating the engine contract.
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
README.md describes the studio, shows one rendered example still (docs/example-still.jpg), lists prerequisites and the commands to restore, narrate and render a video, and points to CLAUDE.md for details. Verified each criterion against the file.
<!-- SECTION:FINAL_SUMMARY:END -->
