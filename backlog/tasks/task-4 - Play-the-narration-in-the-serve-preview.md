---
id: TASK-4
title: Play the narration in the --serve preview
status: To Do
assignee: []
created_date: '2026-10-02 13:21'
labels: []
dependencies: []
references:
  - render.py
  - engine/engine.js
priority: medium
type: enhancement
ordinal: 4000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
`render.py --serve` (`just preview`) shows the scenes with a scrubber but no sound, so timing can only be judged after a full render (~100 s). Hearing the narration while scrubbing would shorten the review loop for reveal timing.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Preview plays `out/<slug>/narration.wav` in sync with the playhead; play/pause (space) and scrubbing move the audio too
- [ ] #2 Without narration.wav the preview still works, silently, with a visible note
- [ ] #3 Rendering is unchanged: shasum of sampled stills identical before/after
<!-- AC:END -->
