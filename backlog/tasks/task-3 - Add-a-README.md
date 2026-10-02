---
id: TASK-3
title: Add a README
status: In Progress
assignee:
  - '@claude'
created_date: '2026-10-02 13:21'
updated_date: '2026-10-02 15:47'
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
- [ ] #1 README says what the studio does and shows one rendered example (still or link)
- [ ] #2 README lists prerequisites (uv, just, ffmpeg, direnv/gopass for keys) and the commands to render an existing video
- [ ] #3 README points to CLAUDE.md for details instead of duplicating it
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. README.md written and committed (4aa5c1d), later updated for backup/restore and examples/.
2. Close AC #1: add one rendered example still. Generated files are not committed in this repo, so commit a single curated, downscaled still under docs/ as documentation, and show it in README.
3. Verify all three ACs against README.md.
<!-- SECTION:PLAN:END -->
