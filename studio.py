"""Where a video's files live. Shared by narrate.py and render.py.

    videos/<slug>/script.yaml     narration cues + `style:` + optional `format:` (input, committed)
    videos/<slug>/scenes.js       what is drawn (committed)
    styles/<style>/               style.js, fonts.css, fonts/
    out/<slug>/                   narration segments, narration.wav, timeline.json, movie.mp4, stills
                                  (generated, never committed; `just backup` / `just restore`)
"""

import re
from dataclasses import dataclass
from functools import cached_property
from pathlib import Path

import yaml

ROOT = Path(__file__).parent
NAME = re.compile(r"^[a-z0-9-]+$")
# script.yaml `format:` -> frame size. Keep in step with FORMATS in engine/engine.js.
FORMATS = {"landscape": (1920, 1080), "short": (1080, 1920)}


@dataclass(frozen=True)
class Video:
    slug: str

    @property
    def dir(self) -> Path:
        return ROOT / "videos" / self.slug

    @cached_property
    def script(self) -> dict:
        return yaml.safe_load((self.dir / "script.yaml").read_text())

    @property
    def style(self) -> str:
        return self.script["style"]

    @property
    def format(self) -> str:
        return self.script.get("format", "landscape")

    @property
    def size(self) -> tuple[int, int]:
        return FORMATS[self.format]

    @property
    def timeline(self) -> Path:
        return self.out / "timeline.json"

    @property
    def out(self) -> Path:
        return ROOT / "out" / self.slug

    @property
    def segments(self) -> Path:
        return self.out / "narration"

    @property
    def narration(self) -> Path:
        return self.out / "narration.wav"


def load_video(arg: str) -> Video:
    """Accept `videos/<slug>`, a path to it, or just `<slug>`."""
    slug = Path(arg).name
    if not NAME.match(slug):
        raise SystemExit(f"invalid video name {slug!r}: use lowercase letters, digits and dashes")
    video = Video(slug)
    if not (video.dir / "script.yaml").exists():
        known = ", ".join(sorted(p.name for p in (ROOT / "videos").iterdir() if p.is_dir()))
        raise SystemExit(f"no videos/{slug}/script.yaml (videos: {known})")
    if video.format not in FORMATS:
        raise SystemExit(f"videos/{slug}/script.yaml: unknown format {video.format!r} (formats: {', '.join(FORMATS)})")
    style = video.script.get("style", "")
    if not NAME.match(style) or not (ROOT / "styles" / style / "style.js").exists():
        raise SystemExit(f"videos/{slug}/script.yaml: unknown style {style!r}")
    return video
