"""Generate .srt subtitles for M:\\projecto1 videos using faster-whisper (resumable).

Usage:
  python generate_subtitles.py              # transcribe all remaining videos
  python generate_subtitles.py --limit 5    # transcribe next 5 videos only
"""
import argparse
import json
import os
import re
import subprocess
import sys
from pathlib import Path

from faster_whisper import WhisperModel

APP_ROOT = Path(__file__).resolve().parent
TRANSCRIPTS_DIR = APP_ROOT / "transcripts"
MEDIA_ROOT = Path(os.environ.get("MEDIA_ROOT", r"M:\projecto1")).resolve()
VIDEOS_JS = APP_ROOT / "assets" / "js" / "videos.generated.js"


def fmt_srt_ts(sec: float) -> str:
    ms = max(0, int(round(sec * 1000)))
    h = ms // 3600000
    m = (ms % 3600000) // 60000
    s = (ms % 60000) // 1000
    rem = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{rem:03d}"


def load_videos():
    txt = VIDEOS_JS.read_text(encoding="utf-8")
    return json.loads(re.search(r"GENERATED_VIDEOS\s*=\s*(\[.*?\]);", txt, re.S).group(1))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--model", default="tiny.en", help="Whisper model (tiny.en, base.en, small.en)")
    ap.add_argument("--limit", type=int, default=0, help="Max videos to process in this run (0 = all)")
    ap.add_argument("--ingest", action="store_true", default=True, help="Run ask/ingest.py when done")
    args = ap.parse_args()

    TRANSCRIPTS_DIR.mkdir(parents=True, exist_ok=True)
    videos = sorted(load_videos(), key=lambda v: v.get("durSec") or 999999)

    pending = []
    for v in videos:
        src = MEDIA_ROOT / v["relPath"]
        if not src.is_file():
            continue
        srt_out = TRANSCRIPTS_DIR / (Path(v["relPath"]).with_suffix(".srt"))
        if not srt_out.is_file():
            pending.append((v, src, srt_out))

    print(f"Pending videos: {len(pending)} / {len(videos)}")
    if not pending:
        return

    if args.limit > 0:
        pending = pending[:args.limit]

    print(f"Loading faster-whisper '{args.model}' (int8 CPU)...")
    model = WhisperModel(args.model, device="cpu", compute_type="int8")

    done = 0
    for v, src, srt_out in pending:
        srt_out.parent.mkdir(parents=True, exist_ok=True)
        print(f"[{done + 1}/{len(pending)}] Transcribing {v['t']} ({v['dur']})...")
        segments, _ = model.transcribe(str(src), beam_size=1, vad_filter=True)
        lines = []
        for idx, seg in enumerate(segments, 1):
            text = seg.text.strip()
            if not text:
                continue
            lines.append(f"{idx}\n{fmt_srt_ts(seg.start)} --> {fmt_srt_ts(seg.end)}\n{text}\n")
        srt_out.write_text("\n".join(lines), encoding="utf-8")
        done += 1
        if args.ingest:
            sys.path.insert(0, str(APP_ROOT / "modules" / "vault"))
            sys.path.insert(0, str(APP_ROOT / "modules" / "ask"))
            import vault
            import ask as ask_mod
            sys.path.insert(0, str(APP_ROOT / "modules" / "ask"))
            import ingest as ingest_mod
            cues = ingest_mod.parse_srt(srt_out.read_text(encoding="utf-8", errors="replace"))
            body_lines = "\n".join(f"@{ingest_mod.hms(s)} {t}" for s, t in cues)
            for item in vault.list_notes("lessons"):
                n = vault.read_note(item["path"])
                if n and n.get("lesson") == v["relPath"]:
                    new_body = re.sub(r"\n## Transcript\b.*?(?=\n## |\Z)", f"\n## Transcript\n\n{body_lines}\n", n["body"], flags=re.S)
                    if new_body == n["body"]:
                        new_body = n["body"].rstrip() + f"\n\n## Transcript\n\n{body_lines}\n"
                    vault.write_note(rel=item["path"], title=n["title"], body=new_body, tags=n.get("tags", []), lesson=n.get("lesson", ""), kind="lessons")
                    break
            ask_mod.build_index(force=True)


if __name__ == "__main__":
    main()
