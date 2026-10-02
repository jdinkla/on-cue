"""Synthesize a video's script.yaml cue by cue with ttspy; write the narration and its timeline.

    uv run narrate.py videos/<slug>            # API keys via .envrc (direnv)
    uv run narrate.py videos/<slug> --force    # re-synthesize every cue

Synthesis is ttspy's `synthesize_script`: each cue becomes its own WAV, so
its duration is measured, not estimated. Cues are cached by a hash of what
was sent to the provider: editing one cue's text re-synthesizes only that
cue. With everything cached, no API keys are needed (e.g. after only
changing pauses). Each cue's leading and trailing silence is trimmed, so
pause_after_s is the gap you actually hear.

Here: Whisper supplies word-level start times (cached next to the segment as
.words.json), so the sketch can sync to spoken words.

Writes out/<slug>/narration/<nn>-<id>-<hash>.wav, out/<slug>/narration.wav, and
out/<slug>/timeline.json ({total_s, cues: [{id, start_s, duration_s, caption, words}]};
see examples/timeline.json).
"""

import argparse
import json
from functools import cache
from pathlib import Path

from openai import OpenAI
from tts import LineTiming, ScriptLine, TTSClient, synthesize_script

from studio import ROOT, load_video


@cache
def whisper() -> OpenAI:
    return OpenAI()  # created on first use, so fully cached runs need no API key


def transcribe_words(segment: Path) -> list[dict]:
    """Word start/end times within the segment file, cached next to it."""
    cached = segment.with_suffix(".words.json")
    if not cached.exists():
        with segment.open("rb") as f:
            result = whisper().audio.transcriptions.create(
                model="whisper-1", file=f, response_format="verbose_json", timestamp_granularities=["word"]
            )
        words = [{"word": w.word, "start": w.start, "end": w.end} for w in result.words or []]
        cached.write_text(json.dumps(words, indent=1) + "\n")
    return json.loads(cached.read_text())


def cue_prompt(voice: dict, cue: dict) -> str | None:
    return " ".join(p.strip() for p in (voice.get("prompt"), cue.get("prompt")) if p) or None


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("video", help="videos/<slug> (or just the slug)")
    parser.add_argument("--force", action="store_true", help="ignore cached segments")
    args = parser.parse_args()

    video = load_video(args.video)
    voice, cues = video.script["voice"], video.script["cues"]
    lines = [
        ScriptLine(cue["text"], prompt=cue_prompt(voice, cue), pause_after_s=float(cue.get("pause_after_s", 0)), label=cue["id"])
        for cue in cues
    ]

    def progress(line: ScriptLine, t: LineTiming) -> None:
        status = "cached" if t.cached else "synthesized"
        print(f"  {t.label:10} {t.start_s:6.2f}s  +{t.duration_s:5.2f}s speech  +{line.pause_after_s:.1f}s pause  ({status})")

    track = synthesize_script(
        TTSClient(provider=voice["provider"]),
        lines,
        voice_id=voice["voice"],
        model_id=voice.get("model"),
        output_format=voice.get("format", "wav"),
        segments_dir=video.segments,
        output_path=video.narration,
        force=args.force,
        on_line=progress,
    )

    timeline = [
        {
            "id": cue["id"],
            "start_s": round(t.start_s, 3),
            "duration_s": round(t.duration_s, 3),
            "caption": " ".join(cue.get("caption", cue["text"]).split()),
            "words": [
                {"word": w["word"], "start_s": round(t.start_s + max(0.0, w["start"] - t.trimmed_start_s), 3)}
                for w in transcribe_words(t.segment)
            ],
        }
        for cue, t in zip(cues, track.lines, strict=True)
    ]
    video.timeline.write_text(json.dumps({"total_s": round(track.total_s, 3), "cues": timeline}, indent=2) + "\n")
    print(f"total {track.total_s:.2f}s -> {video.narration.relative_to(ROOT)}, {video.timeline.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
