import datetime
import json
import os
import re
import struct
from pathlib import Path

DEFAULT_MEDIA_ROOT = r"M:\projecto1"
VIDEO_EXTS = {".mp4", ".mkv", ".webm", ".mov", ".m4v"}
RESOURCE_EXTS = {".xlsx", ".pbix", ".csv", ".md", ".pdf", ".zip"}


def parse_mp4_duration(path: str) -> float:
    """Read duration in seconds from an MP4 file's moov/mvhd box without loading mdat."""
    try:
        file_size = os.path.getsize(path)
        with open(path, "rb") as f:
            def find_box(start: int, end: int, target: bytes):
                pos = start
                while pos + 8 <= end:
                    f.seek(pos)
                    header = f.read(8)
                    if len(header) < 8:
                        break
                    size, box_type = struct.unpack(">I4s", header)
                    hdr_len = 8
                    if size == 1:
                        ext = f.read(8)
                        if len(ext) < 8:
                            break
                        size = struct.unpack(">Q", ext)[0]
                        hdr_len = 16
                    elif size == 0:
                        size = end - pos
                    if size < hdr_len:
                        break
                    if box_type == target:
                        return pos + hdr_len, pos + size
                    pos += size
                return None

            moov = find_box(0, file_size, b"moov")
            if not moov:
                return 0.0
            mvhd = find_box(moov[0], moov[1], b"mvhd")
            if not mvhd:
                return 0.0
            f.seek(mvhd[0])
            vf = f.read(4)
            if len(vf) < 4:
                return 0.0
            version = vf[0]
            if version == 0:
                data = f.read(16)
                if len(data) < 16:
                    return 0.0
                _, _, timescale, duration = struct.unpack(">IIII", data)
            elif version == 1:
                data = f.read(28)
                if len(data) < 28:
                    return 0.0
                _, _, timescale, duration = struct.unpack(">QQIQ", data)
            else:
                return 0.0
            return (duration / timescale) if timescale else 0.0
    except OSError:
        return 0.0


def fmt_hms(sec: float) -> str:
    total = max(0, int(round(sec)))
    h = total // 3600
    m = (total % 3600) // 60
    s = total % 60
    return f"{h:02d}:{m:02d}:{s:02d}"


def track_for_top(top: str) -> str:
    low = top.lower()
    if "machine-learning" in low or "ml" == low:
        return "ML"
    if "data-analyst" in low or "da" == low:
        return "DA"
    return "PR"


def parse_filename(stem: str):
    # Match patterns like: 01_[2026-11-30_to_2026-12-01]_Title or 01_[2026-12-01]_Title or 01_Title
    n = "00"
    date_start = None
    date_end = None
    rest = stem

    m_num = re.match(r"^(\d{1,3})[_\-\s]+(.*)$", rest)
    if m_num:
        n = m_num.group(1).zfill(2)
        rest = m_num.group(2)

    m_date = re.match(r"^\[(\d{4}-\d{2}-\d{2})(?:_to_(\d{4}-\d{2}-\d{2}))?\][_\-\s]*(.*)$", rest)
    if m_date:
        date_start = m_date.group(1)
        date_end = m_date.group(2) or date_start
        rest = m_date.group(3)

    title = rest.strip() or stem
    return n, date_start, date_end, title


def scan_media(media_root: str = DEFAULT_MEDIA_ROOT):
    root_path = Path(media_root)
    if not root_path.exists():
        return [], [], []

    videos = []
    resources = []
    roadmap_map = {}
    vid_id = 1
    res_id = 1

    for dirpath, dirnames, filenames in os.walk(root_path):
        dirnames[:] = sorted(d for d in dirnames if d.lower() != "productivity" and not d.startswith("."))
        for fname in sorted(filenames):
            ext = os.path.splitext(fname)[1].lower()
            full = Path(dirpath) / fname
            rel = full.relative_to(root_path)
            parts = rel.parts
            top = parts[0] if len(parts) > 1 else "General"
            folder = parts[1] if len(parts) > 2 else (parts[0] if len(parts) == 2 else "General")
            if len(parts) > 3:
                folder = "/".join(parts[1:-1])
            track = track_for_top(top)

            if ext in RESOURCE_EXTS and len(parts) > 1:
                try:
                    sz_kb = round(full.stat().st_size / 1024, 1)
                except OSError:
                    sz_kb = 0
                resources.append({
                    "id": res_id,
                    "track": track,
                    "folder": folder,
                    "name": fname,
                    "ext": ext.lstrip(".").upper(),
                    "sizeKB": sz_kb,
                    "relPath": rel.as_posix(),
                })
                res_id += 1
                continue

            if ext not in VIDEO_EXTS:
                continue
            stem = os.path.splitext(fname)[0]
            n, date_start, date_end, title = parse_filename(stem)
            dur_sec = parse_mp4_duration(str(full)) if ext in {".mp4", ".m4v", ".mov"} else 0.0

            videos.append({
                "id": vid_id,
                "track": track,
                "roadmap": top,
                "folder": folder,
                "n": n,
                "t": title,
                "durSec": round(dur_sec, 2),
                "dur": fmt_hms(dur_sec),
                "watchSec": 0,
                "watch": "00:00:00",
                "cov": 0,
                "file": "ok",
                "st": "incomplete",
                "dateStart": date_start,
                "dateEnd": date_end,
                "relPath": rel.as_posix(),
            })
            vid_id += 1

            rm_id = track.lower()
            if rm_id not in roadmap_map:
                roadmap_map[rm_id] = {
                    "id": rm_id,
                    "code": track,
                    "name": top if "Roadmap" in top else f"{top.title()} Roadmap",
                    "phases": {},
                }
            phases = roadmap_map[rm_id]["phases"]
            if folder not in phases:
                phases[folder] = []
            phases[folder].append(title)

    roadmaps = []
    for rm_id in ("ml", "da", "pr"):
        if rm_id not in roadmap_map:
            continue
        rm = roadmap_map[rm_id]
        phase_list = []
        total = 0
        for idx, (pname, topics) in enumerate(rm["phases"].items()):
            total += len(topics)
            phase_list.append({
                "name": pname,
                "pct": 0,
                "open": idx == 0,
                "topics": topics,
            })
        roadmaps.append({
            "id": rm["id"],
            "code": rm["code"],
            "name": rm["name"],
            "done": 0,
            "total": total,
            "pct": 0,
            "phases": phase_list,
        })

    return videos, roadmaps, resources


def assign_daily_schedule(videos, start_iso="2026-12-09", hours_per_track=6.0):
    base = datetime.date.fromisoformat(start_iso)
    budget = hours_per_track * 3600.0
    for track in ("DA", "ML"):
        day_idx = 0
        day_sec = 0.0
        for v in videos:
            if v["track"] != track:
                continue
            rem = float(v["durSec"] or 1800.0)
            start_day = day_idx
            while rem > 0.5:
                avail = budget - day_sec
                if avail <= 60.0:
                    day_idx += 1
                    day_sec = 0.0
                    avail = budget
                take = min(rem, avail)
                day_sec += take
                rem -= take
                if rem > 0.5:
                    day_idx += 1
                    day_sec = 0.0
            end_day = day_idx
            v["dateStart"] = (base + datetime.timedelta(days=start_day)).isoformat()
            v["dateEnd"] = (base + datetime.timedelta(days=end_day)).isoformat()


def write_generated_js(out_path: Path, media_root: str = DEFAULT_MEDIA_ROOT):
    videos, roadmaps, resources = scan_media(media_root)
    assign_daily_schedule(videos, "2026-12-09", 6.0)
    content = (
        "// Auto-generated from M:\\projecto1 by scan_videos.py\n"
        f"export const GENERATED_VIDEOS = {json.dumps(videos, ensure_ascii=False, indent=2)};\n\n"
        f"export const GENERATED_ROADMAPS = {json.dumps(roadmaps, ensure_ascii=False, indent=2)};\n\n"
        f"export const GENERATED_RESOURCES = {json.dumps(resources, ensure_ascii=False, indent=2)};\n"
    )
    out_path.write_text(content, encoding="utf-8")
    return len(videos), sum(v["durSec"] for v in videos)


if __name__ == "__main__":
    media_root = os.environ.get("MEDIA_ROOT", DEFAULT_MEDIA_ROOT)
    out = Path(__file__).resolve().parent / "assets" / "js" / "videos.generated.js"
    count, total_sec = write_generated_js(out, media_root)
    print(f"Indexed {count} videos ({total_sec / 3600:.2f} h) -> {out}")
