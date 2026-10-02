# ai-took-a-different-path

An ~83 s explainer of the article
https://jdinkla.github.io/science/2025/12/30/ai-took-a-different-path.html:
six claims about AI from 2016 ("Die komplexe Perspektive") and their 2025
verdicts. Style `kladde`; voice `nova` on OpenAI gpt-4o-mini-tts, with a
calmer, slightly wry prompt than `how-to-make-videos`.
Status: rendered and checked (2026-10-02); not yet watched or approved.
Eight cues/scenes: intro, one per claim (general, understand, creative,
introspection, consciousness, appear), takeaway.

## Brief (pinned with Jörn)

- ~90 s, tech-curious general audience: no "syntax vs. semantics",
  "connectionists" or "operationally"; "refuted, in practice" instead.
- Third person ("Jörn Dinkla wrote down…"): the synthetic voice doesn't speak
  as Jörn.

## Decisions

- The claims and verdicts live once, in `CLAIMS` in `scenes.js`; the claim
  scenes, the stamps and the 2016 card all read from it. The verdicts follow
  the article's summary table ("still holds" for its "Valid").
- The 2016 card appears twice: empty checkboxes in the intro, filled with
  marks and verdicts in the takeaway.
- Each claim scene stamps its verdict on the spoken verdict word. The
  `appear` cue never says "refuted", so its stamp lands on "mattering".
- Examples are invented for illustration, not from the article: the "cat"
  usages and dictionary card (meaning from use), the train reasoning with a
  flagged doubt (introspection), the two chat lines (behaviour vs.
  experience).
- Whisper writes the name as "Jørn"; nothing anchors on it.

## Open

- Several claim scenes show only their heading for the first 2–4 s while the
  claim is spoken (most of all `consciousness`). Whether that reads as calm
  or empty needs a human eye.
