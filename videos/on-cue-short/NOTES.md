# on-cue-short

A ~40 s 9:16 YouTube Short about this studio itself, and the repo's example
for `format: short` (1080×1920) and for the `gemba` style. Topic: audio
first, things appear on cue. Voice `nova` (OpenAI gpt-4o-mini-tts), as in
`how-to-make-videos`. Status: rendered and checked (2026-12-04); Jörn
accepted the outro take; not uploaded.
Six cues/scenes: hook, script, words, cue, render, outro.

## Decisions

- It does not repeat `how-to-make-videos` (frames, the render pipeline):
  this one is about the narration coming first.
- `gemba` with its header name set per video: `STYLE.brand = 'ON CUE'` at
  the top of `scenes.js` (the style's default stays "GO AND SEE"). Station
  markers and badges are not used: on the site they mean "sourced/argued".
- The scenes show the video's own data, read from its timeline: the script
  panel lists its six cues, the bars are their measured lengths, the words
  scene lights each word of its own sentence at Whisper's time for it, and
  the render scene counts its own frames. Nothing of that is typed in.
- Layout as in `go-and-see-short`: everything between `TOP` (284) and
  `H - SAFE.bottom` (1500), x 90–910; centred text uses `MX`, not `CX`.
- Pauses were lengthened after the first render, where a reveal landed on
  a cue's last words and faded at once: hook 0.6 → 1.2 s (the cards change
  places), script 0.7 → 1.2 s (the lengths), render 0.6 → 1.0 s (movie.mp4).
- The outro's first three seconds ("made exactly that way") were empty at
  first; they now recap the four steps on the yellow street.

- Whisper heard the last words of the outro as "On Chew" and "the other
  way around" for "round" in the hook. Jörn listened to the outro take and
  accepted it (2026-12-04). The outro anchors on the cue's last word
  (`lastWord`), not on its spelling.

## Open

- The outro shows `github.com/jdinkla/on-cue`; not checked that the
  repository is public.
- The SAFE margins are still rough values; check an upload on a phone.
- No captions yet (TASK-5).
