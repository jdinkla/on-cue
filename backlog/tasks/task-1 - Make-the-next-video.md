---
id: TASK-1
title: Make the next video
status: Done
assignee:
  - '@claude'
created_date: '2026-10-02 13:21'
updated_date: '2026-10-02 15:51'
labels: []
dependencies: []
references:
  - skills/make-video/SKILL.md
  - CLAUDE.md
priority: high
type: feature
ordinal: 1000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
The studio exists to make more than one video, but so far it has made only `how-to-make-videos`. The `make-video` skill and the `just build`/`render`/`preview` recipes have never been used end to end on a new video (the commands they wrap were verified directly), so the next video is also their first real test.

Topic, audience, length and style are not decided yet: they come from Jörn.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [x] #1 Brief (topic, audience, length, style) agreed with Jörn before any narration is synthesized
- [x] #2 Spoken script approved by Jörn before `narrate` runs
- [x] #3 Rendered with `just build`; `just verify` passes (streams, sync near cue starts)
- [x] #4 Anything the skill or CLAUDE.md got wrong or missed is fixed there
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Brief, script approval, narrate, scenes, stills, render, verify: done in session 2026-10-02 (video ai-took-a-different-path, commit b553c4a).
2. Close AC #3: render with `just build ai-took-a-different-path` (narration fully cached) and run `just verify`.
3. Close AC #4: the make-video skill was not linked into ~/.claude/skills on this machine; recreate the link as CLAUDE.md describes and confirm it resolves. Record any other skill/CLAUDE.md gaps found.
<!-- SECTION:PLAN:END -->

## Implementation Notes

<!-- SECTION:NOTES:BEGIN -->
Video: ai-took-a-different-path (~83 s, kladde, nova, third person), commit b553c4a. Brief pinned via questions (length ~90 s, third person, kladde+nova, tech-curious general audience); spoken script shown and approved before narrate.
Verification: `env -u OPENAI_API_KEY just build ai-took-a-different-path` ran fully from cache and re-rendered 2502 frames; video frame hashes (ffmpeg framemd5) identical to the earlier render (60d683ea…); `just verify`: 1920x1080 h264 + aac, 83.40 s, worst sync offset 0.04 s (tolerance 0.1 s).
Skill/guide gaps found and fixed: make-video skill was not linked on this machine -> linked ~/.claude/skills/make-video (it then appeared in the session's skill list); brief now includes perspective (first/third person) and reading the full source text (CLAUDE.md + SKILL.md, commit 8a404f3).
Not verified by me: voice quality, name pronunciation and timing feel (Jörn reviewed the result as 'looks good').
<!-- SECTION:NOTES:END -->

## Final Summary

<!-- SECTION:FINAL_SUMMARY:BEGIN -->
Made the second video, ai-took-a-different-path, end to end with the studio workflow; rebuilt it with just build (fully cached, frame-identical) and just verify passed (sync within 0.04 s). Fixed the gaps it exposed: missing skill link on this machine, and brief perspective / full-source reading added to CLAUDE.md and the skill.
<!-- SECTION:FINAL_SUMMARY:END -->
