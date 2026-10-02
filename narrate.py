"""Synthesize a video's script.yaml cue by cue with ttspy; write the narration and its timeline.

    uv run narrate.py videos/<slug>            # API keys via .envrc (direnv)
    uv run narrate.py videos/<slug> --force    # re-synthesize every cue

Each cue becomes its own WAV, so its duration is measured, not estimated.
Cues are cached by a hash of what was sent to the provider: editing one
cue's text re-synthesizes only that cue. With everything cached, no API
keys are needed (e.g. after only changing pauses).

Each cue's leading and trailing silence is trimmed, so pause_after_s is the
gap you actually hear. Whisper then supplies word-level start times (cached
next to the segment as .words.json), so the sketch can sync to spoken words.

Writes out/<slug>/narration/<nn>-<id>-<hash>.wav, out/<slug>/narration.wav, and
videos/<slug>/timeline.json ({total_s, cues: [{id, start_s, duration_s, caption, words}]}).
"""

import argparse
import array
import hashlib
import json
import wave
from functools import cache
from pathlib import Path

from openai import OpenAI
from tts.client import TTSClient

from studio import ROOT, load_video

SILENCE = 180  # 16-bit amplitude, about -45 dBFS
KEEP_S = 0.04  # margin left around speech so word edges are not clipped


def read_wav(path: Path) -> tuple[wave._wave_params, bytes]:
    # Duration comes from the bytes actually read: streamed WAVs can carry a
    # placeholder frame count in their header.
    with wave.open(str(path), "rb") as w:
        return w.getparams(), w.readframes(w.getnframes())


def trim_silence(params: wave._wave_params, data: bytes) -> tuple[bytes, float]:
    """Cut leading/trailing silence; return the audio and the seconds cut from the start."""
    if params.sampwidth != 2:
        return data, 0.0
    samples = array.array("h", data)
    loud = [i for i, v in enumerate(samples) if abs(v) > SILENCE]
    if not loud:
        return data, 0.0
    margin = round(KEEP_S * params.framerate) * params.nchannels
    first = max(0, loud[0] - margin) // params.nchannels * params.nchannels
    last = min(len(samples), loud[-1] + 1 + margin)
    return samples[first:last].tobytes(), first / params.nchannels / params.framerate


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


def cue_key(voice: dict, cue: dict) -> str:
    sent = [voice["provider"], voice.get("model"), voice["voice"], cue["text"], cue_prompt(voice, cue)]
    return hashlib.sha256(json.dumps(sent).encode()).hexdigest()[:8]


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("video", help="videos/<slug> (or just the slug)")
    parser.add_argument("--force", action="store_true", help="ignore cached segments")
    args = parser.parse_args()

    video = load_video(args.video)
    voice, cues = video.script["voice"], video.script["cues"]
    client = TTSClient(provider=voice["provider"])
    video.segments.mkdir(parents=True, exist_ok=True)

    params = None
    audio: list[bytes] = []
    timeline: list[dict] = []
    cursor = 0.0
    for i, cue in enumerate(cues):
        segment = video.segments / f"{i:02d}-{cue['id']}-{cue_key(voice, cue)}.wav"
        if args.force or not segment.exists():
            for stale in video.segments.glob(f"{i:02d}-{cue['id']}-*"):
                stale.unlink()
            result = client.generate_audio(
                text=cue["text"],
                voice_id=voice["voice"],
                model_id=voice.get("model"),
                output_format="wav",
                prompt=cue_prompt(voice, cue),
                previous_text=cues[i - 1]["text"] if i > 0 else None,
                next_text=cues[i + 1]["text"] if i + 1 < len(cues) else None,
            )
            segment.write_bytes(result.audio_data)
            status = "synthesized"
        else:
            status = "cached"

        seg_params, data = read_wav(segment)
        if params is None:
            params = seg_params
        elif seg_params[:3] != params[:3]:
            raise SystemExit(f"{segment.name}: format {seg_params[:3]} differs from {params[:3]}")
        data, cut = trim_silence(seg_params, data)
        bytes_per_frame = params.nchannels * params.sampwidth
        duration = len(data) / bytes_per_frame / params.framerate
        pause = float(cue.get("pause_after_s", 0))
        audio += [data, b"\0" * (round(pause * params.framerate) * bytes_per_frame)]
        timeline.append({
            "id": cue["id"],
            "start_s": round(cursor, 3),
            "duration_s": round(duration, 3),
            "caption": " ".join(cue.get("caption", cue["text"]).split()),
            "words": [
                {"word": w["word"], "start_s": round(cursor + max(0.0, w["start"] - cut), 3)}
                for w in transcribe_words(segment)
            ],
        })
        print(f"  {cue['id']:10} {cursor:6.2f}s  +{duration:5.2f}s speech  +{pause:.1f}s pause  ({status})")
        cursor += duration + pause

    assert params is not None
    with wave.open(str(video.narration), "wb") as out:
        out.setnchannels(params.nchannels)
        out.setsampwidth(params.sampwidth)
        out.setframerate(params.framerate)
        out.writeframes(b"".join(audio))
    video.timeline.write_text(json.dumps({"total_s": round(cursor, 3), "cues": timeline}, indent=2) + "\n")
    print(f"total {cursor:.2f}s -> {video.narration.relative_to(ROOT)}, {video.timeline.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
