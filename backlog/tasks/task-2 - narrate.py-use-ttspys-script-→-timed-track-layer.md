---
id: TASK-2
title: 'narrate.py: use ttspy''s script → timed-track layer'
status: In Progress
assignee:
  - '@claude'
created_date: '2026-10-02 13:21'
updated_date: '2026-10-02 14:11'
labels: []
dependencies: []
references:
  - narrate.py
  - pyproject.toml
priority: medium
type: enhancement
ordinal: 2000
---

## Description

<!-- SECTION:DESCRIPTION:BEGIN -->
`narrate.py` contains the per-cue synthesize → trim → concat → timing logic that Polyptych-media-creator also has. Decided by Jörn 2026-10-02: it moves into ttspy (ttspy TASK-1, /Volumes/JD/repositories/ttspy) and movie2 becomes a thin adapter. Whisper word times and `timeline.json` stay here (STT is not ttspy's job). Polyptych's side is Polyptych-media-creator TASK-120.\n\nBlocked until ttspy TASK-1 is released.
<!-- SECTION:DESCRIPTION:END -->

## Acceptance Criteria
<!-- AC:BEGIN -->
- [ ] #1 ttspy pin bumped in pyproject.toml to the release with the script layer
- [ ] #2 `narrate.py` delegates synthesis, caching, trimming and concat to ttspy; Whisper words and timeline.json stay here
- [ ] #3 Fully cached run of `how-to-make-videos` needs no API keys and makes no API calls
- [ ] #4 Re-narrating `how-to-make-videos` reproduces timeline.json (start/duration within 0.01 s) and narration.wav
- [ ] #5 CLAUDE.md "Audio first" section updated to say where each step now lives
<!-- AC:END -->
