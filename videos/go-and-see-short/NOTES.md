# go-and-see-short

A ~41 s 9:16 YouTube Short cut of `go-and-see`: the first video with
`format: short` (1080×1920). Style `gemba`, voice `sage` (as the long
version). Status: rendered and checked (2026-10-05); not yet watched,
listened to, or uploaded.
Five cues/scenes: circle, gemba, dashboard, layers, invite (the long
version's "everywhere" forecast is left out).

## Decisions

- Its own script and scenes, not a re-render of `go-and-see`: portrait
  needs one idea per screen and bigger type (headlines on two lines).
- Everything important sits between `TOP` (284) and `H - SAFE.bottom`
  (1500), x 90–910; the area below 1500 is plain paper, since YouTube's
  title and channel cover it. Centred text uses the safe column's centre
  `MX`, not `CX`.
- No spoken "the story goes like this": "told as parable" stays on screen
  as the kicker.
- The voice prompt spells out "GHEM-bah, with a hard G"; Whisper now hears
  "genba" (a common romanization) instead of the long version's "denba".
- Two cues were re-rolled after the first narration: "circle" had dropped
  its last word ("Watch."), "dashboard" slurred "work went" (Whisper:
  "Wequen"). The second takes transcribe cleanly.

## Open

- The SAFE margins are rough values from common guidance; check the
  upload on a phone and adjust `FORMATS.short.SAFE` in `engine/engine.js`.
- No captions yet (TASK-5); most shorts are watched muted.
- The layers scene shows only its heading for ~3 s before "transcript".
