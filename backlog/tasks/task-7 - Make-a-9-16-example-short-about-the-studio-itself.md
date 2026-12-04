---
id: TASK-7
title: Make a 9:16 example short about the studio itself
status: Done
assignee:
  - '@claude'
created_date: '2026-12-04T10:49:10Z'
updated_date: '2026-12-04T11:49:30Z'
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
- [x] #2 The short lives in `videos/` of the studio repo with script.yaml, scenes.js and NOTES.md, and renders to a 1080x1920 MP4 with narration
- [x] #3 Every cue transcript matches its text, `just verify` passes, and stills with the unsafe margins tinted show nothing important under YouTube`s overlays
- [x] #4 If a style is changed for it, the existing videos using that style render identical stills before and after
- [x] #5 README.md and CLAUDE.md name the short as the 9:16 example
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Hash stills of go-and-see and go-and-see-short. 2. gemba: a video may set the header brand; re-hash. 3. script.yaml, narrate, check transcripts and cue lengths. 4. scenes.js, stills with tinted margins, fix. 5. Full render, just verify. 6. NOTES.md, README.md, CLAUDE.md, STYLE.md.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Jörn approved the six-cue spoken text on 2026-12-04 and chose style `gemba` with a per-video brand ("ON CUE"); voice `nova` as in how-to-make-videos. Slug `on-cue-short`.

Built 2026-12-04 (uncommitted working tree). `videos/on-cue-short`: six cues, 39.6 s, 1190 frames, 1080x1920 with AAC audio. `just verify`: worst speech offset 0.02 s. Stills with tinted unsafe margins: all content between y 284 and 1500, x 90 to 910. gemba change: `STYLE.brand` (default "GO AND SEE"); 23 stills of go-and-see and go-and-see-short hash identical before and after. No missed `said()` anchors in the render log.
AC #3 stays open: Whisper transcribed the outro ending as "On Chew" and the hook as "the other way around" (text: "round"); everything else matches. Jörn needs to listen to the outro take and decide on a re-roll. Narration must be run by Jörn: `direnv exec .` is blocked in the agent shell.

Jörn listened to the outro take on 2026-12-04 and accepted it ("On Chew" is Whisper`s hearing; "around" for "round" left as is).
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
`videos/on-cue-short` (c386709): ~40 s, 1080x1920, gemba, voice nova, six cues about audio first; the scenes show the video`s own cues, lengths, word times and frame count. gemba got a per-video header name (`STYLE.brand`); stills of both go-and-see videos hash identical. `just verify` passes (worst offset 0.02 s); content sits inside the safe area on tinted stills. Not done: timing feel and motion were not reviewed by Jörn beyond the outro audio; the SAFE margins are still unmeasured; the on-screen GitHub URL was not checked to be public.
<!-- SECTION:FINAL_SUMMARY:END -->
