---
id: TASK-5
title: Captions / subtitles from the cue captions
status: To Do
assignee: []
created_date: '2026-10-02 13:21'
labels: []
dependencies: []
references:
  - narrate.py
  - render.py
  - videos/how-to-make-videos/script.yaml
priority: medium
type: feature
ordinal: 5000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
Videos have no captions. Each cue in `script.yaml` already has an optional `caption` (written form, e.g. "FFmpeg" for spoken "F F mpeg"), and timeline.json carries cue and word times, so the data for timed captions exists but is unused. Burned-in vs. sidecar file is not decided.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 Decided with Jörn: burned-in, sidecar (SRT/WebVTT), or both
- [ ] #2 Caption text uses `caption` when present, otherwise `text`
- [ ] #3 Caption timing comes from timeline.json, never hard-coded
- [ ] #4 Verified on `how-to-make-videos` against cue start times (stills for burned-in, file contents for sidecar)
<!-- AC:END -->
