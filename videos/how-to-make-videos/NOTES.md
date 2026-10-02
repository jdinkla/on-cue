# how-to-make-videos

A ~35 s how-to about this studio itself: "Making videos with Opus 5.5,
Python, and p5.js". Style `kladde`; voice `nova` on OpenAI gpt-4o-mini-tts.
Six cues/scenes: title, frames, pipeline, code, loop, outro.

## Decisions

- Spoken spellings "p five J S", "F F mpeg" and "Opus five point five" were
  confirmed by transcribing them back with Whisper, which returned P5.js,
  FFmpeg and Opus 5.5. Not judged by ear yet.
- "Thirty of them every second", not "nine hundred in total": the audio sets
  the length, so a frame count in the narration would go stale.
- The frames scene has the most to show but the shortest cue, so its
  `pause_after_s` went from 0.5 to 1.3 s; the live counter appears on "every".
- The first version was a fixed 30 s with no audio. The title text "A
  30-second how-to" became "A short how-to" once the narration set the length.
- The code card shows a simplified but faithful version of the real loop in
  `render.py`; its `range(...)` uses the real frame count.

## Open

- `nova` is a placeholder voice: choose one by ear.
- Pacing was checked via stills and the sync measurement, not by watching.
