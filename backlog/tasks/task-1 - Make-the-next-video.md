---
id: TASK-1
title: Make the next video
status: In Progress
assignee:
  - '@claude'
created_date: '2026-10-02 13:21'
updated_date: '2026-10-02 15:47'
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
- [ ] #1 Brief (topic, audience, length, style) agreed with Jörn before any narration is synthesized
- [ ] #2 Spoken script approved by Jörn before `narrate` runs
- [ ] #3 Rendered with `just build`; `just verify` passes (streams, sync near cue starts)
- [ ] #4 Anything the skill or CLAUDE.md got wrong or missed is fixed there
<!-- AC:END -->

## Implementation Plan

<!-- SECTION:PLAN:BEGIN -->
1. Brief, script approval, narrate, scenes, stills, render, verify: done in session 2026-10-02 (video ai-took-a-different-path, commit b553c4a).
2. Close AC #3: render with `just build ai-took-a-different-path` (narration fully cached) and run `just verify`.
3. Close AC #4: the make-video skill was not linked into ~/.claude/skills on this machine; recreate the link as CLAUDE.md describes and confirm it resolves. Record any other skill/CLAUDE.md gaps found.
<!-- SECTION:PLAN:END -->
