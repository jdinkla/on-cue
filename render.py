"""Render the p5.js sketch in sketch/ frame by frame and pipe it into ffmpeg.

    uv run render.py                       # full movie with narration -> out/movie.mp4
    uv run render.py --stills 0 150 420    # only these frames, as PNGs in out/stills/
    uv run render.py --serve               # live preview with a scrubber in your browser

Python drives a headless Chromium via Playwright. The sketch never reads the
clock: render.py sets the frame number, the sketch draws it, we grab the
canvas as PNG. So rendering can be as slow as it likes; the video stays smooth.

The movie's length and scene timing come from sketch/timeline.json, and its
sound from out/narration.wav; both are written by narrate.py.
"""

import argparse
import base64
import functools
import http.server
import subprocess
import sys
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).parent
SKETCH = ROOT / "sketch"
OUT = ROOT / "out"
NARRATION = OUT / "narration.wav"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def serve(port: int = 0) -> http.server.ThreadingHTTPServer:
    """Serve sketch/ over HTTP (fonts and scripts don't load reliably from file://)."""
    handler = functools.partial(QuietHandler, directory=str(SKETCH))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def grab(page) -> bytes:
    data_url = page.evaluate("grab()")
    return base64.b64decode(data_url.split(",", 1)[1])


def render_movie(page, movie: dict, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    total, fps = movie["TOTAL"], movie["FPS"]
    if NARRATION.exists():
        audio_in = ["-i", str(NARRATION)]
        audio_out = ["-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k"]
    else:
        print(f"warning: {NARRATION.relative_to(ROOT)} missing, rendering without sound (run narrate.py)")
        audio_in, audio_out = [], []
    ffmpeg = subprocess.Popen(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-f", "image2pipe", "-framerate", str(fps), "-c:v", "png", "-i", "-",
            *audio_in,
            *audio_out,
            "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart",
            str(out),
        ],
        stdin=subprocess.PIPE,
    )
    assert ffmpeg.stdin is not None
    started = time.monotonic()
    for n in range(total):
        page.evaluate(f"renderFrame({n})")
        png = grab(page)
        ffmpeg.stdin.write(png)
        if n % fps == fps - 1 or n == total - 1:
            elapsed = time.monotonic() - started
            print(f"\r  frame {n + 1}/{total}  ({elapsed:.0f}s)", end="", flush=True)
    print()
    ffmpeg.stdin.close()
    if ffmpeg.wait() != 0:
        sys.exit(f"ffmpeg failed with exit code {ffmpeg.returncode}")
    print(f"wrote {out}")


def render_stills(page, frames: list[int]) -> None:
    folder = OUT / "stills"
    folder.mkdir(parents=True, exist_ok=True)
    for n in frames:
        page.evaluate(f"renderFrame({n})")
        path = folder / f"frame_{n:04d}.png"
        path.write_bytes(grab(page))
        print(f"wrote {path}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--out", type=Path, default=OUT / "movie.mp4", help="output video file")
    parser.add_argument("--stills", type=int, nargs="+", metavar="N", help="render only these frames as PNGs")
    parser.add_argument("--serve", action="store_true", help="serve the sketch for a live browser preview")
    args = parser.parse_args()

    if args.serve:
        httpd = serve(8000)
        print("preview at http://127.0.0.1:8000/  (space = play/pause, slider = scrub, Ctrl-C to stop)")
        try:
            threading.Event().wait()
        except KeyboardInterrupt:
            httpd.shutdown()
        return

    httpd = serve()
    url = f"http://127.0.0.1:{httpd.server_address[1]}/index.html?render"
    with sync_playwright() as p:
        browser = p.chromium.launch()
        page = browser.new_page(viewport={"width": 1920, "height": 1080}, device_scale_factor=1)
        page.on("pageerror", lambda e: print(f"sketch error: {e}", file=sys.stderr))
        page.on("console", lambda m: m.type in ("warning", "error") and print(f"sketch {m.type}: {m.text}", file=sys.stderr))
        page.goto(url)
        page.wait_for_function("window.ready === true || window.loadError !== null")
        if error := page.evaluate("window.loadError"):
            sys.exit(f"sketch failed to load: {error}")
        movie = page.evaluate("window.MOVIE")
        if args.stills:
            render_stills(page, args.stills)
        else:
            print(f"rendering {movie['TOTAL']} frames at {movie['FPS']} fps, {movie['W']}x{movie['H']}")
            render_movie(page, movie, args.out)
        browser.close()
    httpd.shutdown()


if __name__ == "__main__":
    main()
