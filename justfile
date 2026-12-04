# justfile for the video studio (on-cue): narrated p5.js videos, timed by their audio
# Run `just --list` to see all targets
# Typical loop: just narrate <video> → just stills <video> → just sheet <video> → just render <video> → just verify <video>
# then just backup <video>; on a fresh clone, just restore <video> first (both need ON_CUE_BACKUP_DIR).
#
# VIDEO accepts a slug or videos/<slug>. Generated files live in out/<slug>/ and are never committed.

fps := "30"  # must match FPS in engine/engine.js
# Optional: where `backup`/`restore` keep out/<video>/. Unset on machines without a backup.
# Set it in .envrc.local (git-ignored, loaded by .envrc): export ON_CUE_BACKUP_DIR=~/some/synced/folder
backup_dir := env_var_or_default("ON_CUE_BACKUP_DIR", "")

# --- Dev ---

[group('dev')]
[doc("Show available commands")]
default:
    @just --list --unsorted

[group('dev')]
[doc("Install dependencies and the headless Chromium that Playwright needs")]
install:
    uv sync
    uv run playwright install --only-shell chromium

# --- Video ---

[group('video')]
[doc("List videos with their style and format")]
videos:
    @for d in videos/*/; do printf '%-28s %-8s %s\n' "$(basename "$d")" "$(grep -m1 '^style:' "$d/script.yaml" | awk '{print $2}')" "$(grep -m1 '^format:' "$d/script.yaml" | awk '{print $2}' | grep . || echo landscape)"; done

[group('video')]
[doc("Synthesize narration + timeline from script.yaml (only changed cues hit the API)")]
narrate VIDEO *ARGS:
    uv run narrate.py {{VIDEO}} {{ARGS}}

[group('video')]
[doc("Render the full movie with narration -> out/<video>/movie.mp4")]
render VIDEO *ARGS:
    uv run render.py {{VIDEO}} {{ARGS}}

[group('video')]
[doc("Narrate, then render")]
build VIDEO: (narrate VIDEO) (render VIDEO)

[group('video')]
[doc("Live preview with scrubber at http://127.0.0.1:8000 (no sound)")]
preview VIDEO:
    uv run render.py {{VIDEO}} --serve

[group('video')]
[doc("Open the rendered movie")]
open VIDEO:
    open out/{{file_name(VIDEO)}}/movie.mp4

# --- Review ---

[group('review')]
[doc("Render every EVERY-th frame (plus the last) as PNG stills")]
stills VIDEO EVERY="30":
    #!/usr/bin/env bash
    set -euo pipefail
    slug="{{file_name(VIDEO)}}"
    total=$(python3 -c "import json, math; print(math.ceil(json.load(open('out/$slug/timeline.json'))['total_s'] * {{fps}}))")
    rm -rf "out/$slug/stills"
    uv run render.py "$slug" --stills $(seq 0 {{EVERY}} $((total - 1))) $((total - 1)) | tail -1

[group('review')]
[doc("Tile the stills into one review sheet -> out/<video>/sheet.png")]
sheet VIDEO COLS="4":
    #!/usr/bin/env bash
    set -euo pipefail
    dir="out/{{file_name(VIDEO)}}"
    n=$(ls "$dir"/stills/frame_*.png | wc -l | tr -d ' ')
    ffmpeg -loglevel error -y -pattern_type glob -i "$dir/stills/frame_*.png" \
        -vf "scale=480:-1,tile={{COLS}}x$(( (n + {{COLS}} - 1) / {{COLS}} )):padding=4:color=gray" -frames:v 1 "$dir/sheet.png"
    echo "wrote $dir/sheet.png ($n stills)"

[group('review')]
[doc("Contact sheet from the encoded MP4, one frame per second -> out/<video>/contact.png")]
contact VIDEO:
    #!/usr/bin/env bash
    set -euo pipefail
    dir="out/{{file_name(VIDEO)}}"
    secs=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$dir/movie.mp4")
    rows=$(python3 -c "import math; print(math.ceil(math.ceil($secs) / 6))")
    ffmpeg -loglevel error -y -i "$dir/movie.mp4" \
        -vf "fps=1,scale=384:-1,tile=6x$rows:padding=4:color=gray" -frames:v 1 "$dir/contact.png"
    echo "wrote $dir/contact.png"

[group('review')]
[doc("Show streams, frame count and duration of the rendered movie")]
probe VIDEO:
    ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,nb_frames,duration:format=duration,size \
        -of compact out/{{file_name(VIDEO)}}/movie.mp4

[group('review')]
[doc("Check that speech in the MP4 starts where timeline.json says each cue starts")]
sync VIDEO TOLERANCE="0.1":
    #!/usr/bin/env python3
    import json, re, subprocess, sys
    slug = "{{file_name(VIDEO)}}"
    cues = json.load(open(f"out/{slug}/timeline.json"))["cues"]
    log = subprocess.run(
        ["ffmpeg", "-hide_banner", "-i", f"out/{slug}/movie.mp4", "-map", "0:a",
         "-af", "silencedetect=noise=-45dB:d=0.45", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    onsets = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", log)]
    worst = 0.0
    for cue in cues[1:]:
        near = min(onsets, key=lambda x: abs(x - cue["start_s"]), default=float("nan"))
        diff = near - cue["start_s"]
        worst = max(worst, abs(diff))
        print(f"{cue['id']:12} cue {cue['start_s']:7.2f}s  speech {near:7.2f}s  {diff:+.2f}s")
    ok = worst <= {{TOLERANCE}}
    print(f"worst offset {worst:.2f}s: {'ok' if ok else 'OUT OF SYNC'} (tolerance {{TOLERANCE}}s)")
    sys.exit(0 if ok else 1)

[group('review')]
[doc("Verify a rendered movie: streams, audio sync, contact sheet")]
verify VIDEO: (probe VIDEO) (sync VIDEO) (contact VIDEO)

# --- Backup ---

[group('backup')]
[doc("Copy out/<video>/ (narration cache, narration.wav, timeline.json, movie.mp4) to $ON_CUE_BACKUP_DIR; skips stills")]
backup VIDEO:
    #!/usr/bin/env bash
    set -euo pipefail
    slug="{{file_name(VIDEO)}}"
    [ -n "{{backup_dir}}" ] || { echo "no backup configured: set ON_CUE_BACKUP_DIR (e.g. in .envrc.local)" >&2; exit 1; }
    dest="{{backup_dir}}/$slug"
    [ -d "out/$slug" ] || { echo "nothing to back up: out/$slug does not exist" >&2; exit 1; }
    mkdir -p "$dest"
    rsync -a --exclude stills/ "out/$slug/" "$dest/"
    echo "backed up out/$slug -> $dest"
    du -sh "$dest"

[group('backup')]
[doc("Copy the backup in $ON_CUE_BACKUP_DIR back into out/<video>/ (e.g. on a fresh clone); never overwrites newer local files")]
restore VIDEO:
    #!/usr/bin/env bash
    set -euo pipefail
    slug="{{file_name(VIDEO)}}"
    [ -n "{{backup_dir}}" ] || { echo "no backup configured: set ON_CUE_BACKUP_DIR (e.g. in .envrc.local)" >&2; exit 1; }
    src="{{backup_dir}}/$slug"
    [ -d "$src" ] || { echo "no backup for $slug in {{backup_dir}}" >&2; exit 1; }
    mkdir -p "out/$slug"
    rsync -a --update "$src/" "out/$slug/"
    echo "restored $src -> out/$slug"

[group('review')]
[doc("Remove stills, sheets and the movie (keeps the paid-for narration cache)")]
clean VIDEO:
    rm -rf out/{{file_name(VIDEO)}}/stills out/{{file_name(VIDEO)}}/sheet.png out/{{file_name(VIDEO)}}/contact.png out/{{file_name(VIDEO)}}/movie.mp4
