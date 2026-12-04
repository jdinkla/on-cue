---
id: TASK-7
title: Make a 9:16 example short about the studio itself
status: In Progress
assignee:
  - '@claude'
created_date: '2026-12-04T10:49:10Z'
updated_date: '2026-12-04T10:52:05Z'
labels: []
dependencies: []
references:
  - videos/how-to-make-videos
  - styles/gemba/style.js
  - styles/kladde/style.js
priority: medium
ordinal: 7000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
After TASK-6 the studio repo keeps only `how-to-make-videos` (landscape, kladde) as an example. Nothing in the repo then demonstrates `format: short` or a second style: `go-and-see-short` did, but it is content about Jörn`s site and moved to the videos repo. A short about the tool itself (working slug `on-cue-short`, about 40 s, topic: audio first / things appear on cue) fills that gap without tying the package to specific content. Open point found while planning: both styles hard-code a brand in their chrome (gemba: "GO AND SEE" header and "YOU ARE HERE" strip; kladde: "Jörn Dinkla"), and kladde has never been rendered in portrait.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Jörn has approved the spoken text before any synthesis, and the choice of style and voice is recorded in the task
- [ ] #2 The short lives in `videos/` of the studio repo with script.yaml, scenes.js and NOTES.md, and renders to a 1080x1920 MP4 with narration
- [ ] #3 Every cue transcript matches its text, `just verify` passes, and stills with the unsafe margins tinted show nothing important under YouTube`s overlays
- [ ] #4 If a style is changed for it, the existing videos using that style render identical stills before and after
- [ ] #5 README.md and CLAUDE.md name the short as the 9:16 example
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Hash stills of go-and-see and go-and-see-short. 2. gemba: a video may set the header brand; re-hash. 3. script.yaml, narrate, check transcripts and cue lengths. 4. scenes.js, stills with tinted margins, fix. 5. Full render, just verify. 6. NOTES.md, README.md, CLAUDE.md, STYLE.md.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Jörn approved the six-cue spoken text on 2026-12-04 and chose style `gemba` with a per-video brand ("ON CUE"); voice `nova` as in how-to-make-videos. Slug `on-cue-short`.
<!-- SECTION:NOTES:END -->
