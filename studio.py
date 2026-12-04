"""Where a video's files live. Shared by narrate.py and render.py.

    <videos>/<slug>/script.yaml   narration cues + `style:` + optional `format:` (input, committed)
    <videos>/<slug>/scenes.js     what is drawn (committed)
    styles/<style>/               style.js, fonts.css, fonts/
    out/<slug>/                   narration segments, narration.wav, timeline.json, movie.mp4, stills
                                  (generated, never committed; `just backup` / `just restore`)

<videos> is `videos/` here (the examples) or the folder named by ON_CUE_VIDEOS_DIR
(your own videos, usually their own repository). `out/` is always here.
"""

import os
import re
from dataclasses import dataclass
from functools import cached_property
from pathlib import Path

import yaml

ROOT = Path(__file__).parent
NAME = re.compile(r"^[a-z0-9-]+$")
# script.yaml `format:` -> frame size. Keep in step with FORMATS in engine/engine.js.
FORMATS = {"landscape": (1920, 1080), "short": (1080, 1920)}


def video_roots() -> list[Path]:
    """Folders that hold videos: the examples here, then ON_CUE_VIDEOS_DIR if set."""
    roots = [ROOT / "videos"]
    if extra := os.environ.get("ON_CUE_VIDEOS_DIR"):
        roots.append(Path(extra).expanduser().resolve())
    return roots


@dataclass(frozen=True)
class Video:
    slug: str
    dir: Path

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


def list_videos() -> list[Video]:
    found: dict[str, Video] = {}
    for root in video_roots():
        if root.is_dir():
            for p in sorted(root.iterdir()):
                if (p / "script.yaml").exists():
                    found.setdefault(p.name, Video(p.name, p))  # the first root wins, as in load_video
    return list(found.values())


def load_video(arg: str) -> Video:
    """Accept `<slug>`, `videos/<slug>`, or a path to a video folder anywhere."""
    slug = Path(arg).name
    if not NAME.match(slug):
        raise SystemExit(f"invalid video name {slug!r}: use lowercase letters, digits and dashes")
    given = Path(arg).expanduser().resolve()
    candidates = [given] if (given / "script.yaml").exists() else [root / slug for root in video_roots()]
    folder = next((c for c in candidates if (c / "script.yaml").exists()), None)
    if folder is None:
        known = ", ".join(v.slug for v in list_videos())
        where = " or ".join(str(r) for r in video_roots())
        raise SystemExit(f"no {slug}/script.yaml in {where} (videos: {known})")
    video = Video(slug, folder)
    if video.format not in FORMATS:
        raise SystemExit(f"{slug}/script.yaml: unknown format {video.format!r} (formats: {', '.join(FORMATS)})")
    style = video.script.get("style", "")
    if not NAME.match(style) or not (ROOT / "styles" / style / "style.js").exists():
        raise SystemExit(f"{slug}/script.yaml: unknown style {style!r}")
    return video


if __name__ == "__main__":  # `just videos`
    for v in list_videos():
        home = "" if v.dir.parent == ROOT / "videos" else f"  {v.dir.parent}"
        print(f"{v.slug:28} {v.style:8} {v.format:10}{home}")
