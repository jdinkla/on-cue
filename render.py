"""Render a video's p5.js scenes frame by frame and pipe them into ffmpeg.

    uv run render.py videos/<slug>                      # full movie with narration -> out/<slug>/movie.mp4
    uv run render.py videos/<slug> --stills 0 150 420   # only these frames -> out/<slug>/stills/
    uv run render.py videos/<slug> --every 30           # every 30th frame plus the last, as stills
    uv run render.py videos/<slug> --serve              # live preview with a scrubber in your browser

Python drives a headless Chromium via Playwright. The sketch never reads the
clock: render.py sets the frame number, the sketch draws it, we grab the
canvas as PNG. So rendering can be as slow as it likes; the video stays smooth.

The movie's length and scene timing come from out/<slug>/timeline.json,
and its sound from out/<slug>/narration.wav; both are written by narrate.py.
engine/index.html loads the engine, the video's style and its scenes.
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

from studio import ROOT, Video, load_video


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def serve(video: Video, port: int = 0) -> http.server.ThreadingHTTPServer:
    """Serve the repo over HTTP (fonts and scripts don't load reliably from file://).

    /videos/<slug>/ is the video's folder, wherever it lives (see studio.video_roots).
    """
    prefix = f"/videos/{video.slug}/"

    class Handler(QuietHandler):
        def translate_path(self, path: str) -> str:
            clean = path.split("?", 1)[0].split("#", 1)[0]
            if clean.startswith(prefix):
                # translate_path normalises the rest, so ".." cannot leave the video folder
                inside = Path(super().translate_path("/" + clean[len(prefix):])).relative_to(ROOT)
                return str(video.dir / inside)
            return super().translate_path(path)

    handler = functools.partial(Handler, directory=str(ROOT))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def grab(page) -> bytes:
    data_url = page.evaluate("grab()")
    return base64.b64decode(data_url.split(",", 1)[1])


def page_path(video: Video) -> str:
    return f"engine/index.html?video={video.slug}&style={video.style}&format={video.format}"


def render_movie(page, movie: dict, video: Video, out: Path) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    total, fps = movie["TOTAL"], movie["FPS"]
    if video.narration.exists():
        audio_in = ["-i", str(video.narration)]
        audio_out = ["-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k"]
    else:
        print(f"warning: {video.narration.relative_to(ROOT)} missing, rendering without sound (run narrate.py)")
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


def render_stills(page, video: Video, frames: list[int]) -> None:
    folder = video.out / "stills"
    folder.mkdir(parents=True, exist_ok=True)
    for n in frames:
        page.evaluate(f"renderFrame({n})")
        path = folder / f"frame_{n:04d}.png"
        path.write_bytes(grab(page))
        print(f"wrote {path}")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("video", help="videos/<slug> (or just the slug)")
    parser.add_argument("--out", type=Path, help="output video file (default: out/<slug>/movie.mp4)")
    stills = parser.add_mutually_exclusive_group()
    stills.add_argument("--stills", type=int, nargs="+", metavar="N", help="render only these frames as PNGs")
    stills.add_argument("--every", type=int, metavar="N", help="render every N-th frame, plus the last, as PNGs")
    parser.add_argument("--serve", action="store_true", help="serve the sketch for a live browser preview")
    args = parser.parse_args()
    if args.every is not None and args.every < 1:
        parser.error("--every must be at least 1")
    video = load_video(args.video)

    if args.serve:
        httpd = serve(video, 8000)
        print(f"preview at http://127.0.0.1:8000/{page_path(video)}  (space = play/pause, slider = scrub, Ctrl-C to stop)")
        try:
            threading.Event().wait()
        except KeyboardInterrupt:
            httpd.shutdown()
        return

    httpd = serve(video)
    url = f"http://127.0.0.1:{httpd.server_address[1]}/{page_path(video)}&render"
    with sync_playwright() as p:
        browser = p.chromium.launch()
        width, height = video.size
        page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
        page.on("pageerror", lambda e: print(f"sketch error: {e}", file=sys.stderr))
        page.on("console", lambda m: m.type in ("warning", "error") and print(f"sketch {m.type}: {m.text}", file=sys.stderr))
        page.goto(url)
        page.wait_for_function("window.ready === true || window.loadError !== null")
        if error := page.evaluate("window.loadError"):
            sys.exit(f"sketch failed to load: {error}")
        movie = page.evaluate("window.MOVIE")
        if (movie["W"], movie["H"]) != video.size:
            sys.exit(f"engine renders {movie['W']}x{movie['H']}, studio.py expects {video.size}: FORMATS out of step")
        if args.every:
            last = movie["TOTAL"] - 1
            render_stills(page, video, [*range(0, last, args.every), last])
        elif args.stills:
            render_stills(page, video, args.stills)
        else:
            print(f"rendering {video.slug} ({video.style}): {movie['TOTAL']} frames at {movie['FPS']} fps, {movie['W']}x{movie['H']}")
            render_movie(page, movie, video, args.out or video.out / "movie.mp4")
        misses = page.evaluate("saidMisses()")
        browser.close()
    httpd.shutdown()
    if misses:  # each was already printed as a sketch warning; its reveal shows at scene start
        sys.exit(f"{len(misses)} said() anchor(s) matched no spoken word: fix them in scenes.js")


if __name__ == "__main__":
    main()
