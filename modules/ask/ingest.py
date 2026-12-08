"""
ingest.py — put timestamped transcripts into the lesson notes.

The agent can only cite what exists. This script is how transcripts get
into the vault, in the one format the chunker understands:

    @00:00  opening line of the segment
    @04:12  next segment
    ...

Usage
-----
    # from a .srt / .vtt / .txt transcript, one lesson at a time
    python modules/ask/ingest.py --lesson "01 · Excel-Full for DataAnalyst" --srt subs.srt

    # from a folder of transcripts named after the lesson number
    python modules/ask/ingest.py --dir transcripts/

    # check what the index currently sees
    python modules/ask/ingest.py --status

SRT and VTT are parsed properly (cue timings become the timestamps).
A plain .txt is accepted if it already uses `@MM:SS text` lines.
"""

from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "vault"))

import vault  # noqa: E402


# --------------------------------------------------------------------------
# Parsers
# --------------------------------------------------------------------------

_SRT_TIME = re.compile(
    r"(\d{1,2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{1,2}):(\d{2}):(\d{2})[,.](\d{3})"
)


def parse_srt(text: str) -> list[tuple[int, str]]:
    """SRT/VTT -> [(start_seconds, line)]. Cues are merged into ~1 line each."""
    cues: list[tuple[int, str]] = []
    blocks = re.split(r"\n\s*\n", text.replace("\r\n", "\n"))
    for block in blocks:
        lines = [l for l in block.split("\n") if l.strip()]
        if not lines:
            continue
        m = None
        for i, line in enumerate(lines):
            m = _SRT_TIME.search(line)
            if m:
                lines = lines[i + 1:]
                break
        if not m:
            continue
        start = int(m.group(1)) * 3600 + int(m.group(2)) * 60 + int(m.group(3))
        body = " ".join(l.strip() for l in lines if not l.strip().isdigit())
        body = re.sub(r"<[^>]+>", "", body).strip()
        if body:
            cues.append((start, body))
    return cues


def parse_stamped(text: str) -> list[tuple[int, str]]:
    """Already-stamped text -> [(seconds, line)]."""
    out = []
    for line in text.splitlines():
        m = re.match(r"^\s*\[?@?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s+(.*)$", line)
        if m and m.group(2).strip():
            parts = [int(p) for p in m.group(1).split(":")]
            sec = parts[0] * 3600 + parts[1] * 60 + parts[2] if len(parts) == 3 else parts[0] * 60 + parts[1]
            out.append((sec, m.group(2).strip()))
    return out


def hms(sec: int) -> str:
    h, m, s = sec // 3600, (sec % 3600) // 60, sec % 60
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


def merge_cues(cues: list[tuple[int, str]], target_words: int = 60) -> list[tuple[int, str]]:
    """Group short cues into readable segments so the note stays skimmable."""
    out: list[tuple[int, str]] = []
    buf: list[str] = []
    start = cues[0][0] if cues else 0
    for sec, text in cues:
        if not buf:
            start = sec
        buf.append(text)
        if len(" ".join(buf).split()) >= target_words:
            out.append((start, " ".join(buf)))
            buf = []
    if buf:
        out.append((start, " ".join(buf)))
    return out


# --------------------------------------------------------------------------
# Writing
# --------------------------------------------------------------------------

def find_lesson(name: str) -> dict | None:
    """Match a lesson note by exact title, slug, or a distinctive substring."""
    lessons = vault.list_notes("lessons")
    key = name.strip().lower()
    for n in lessons:
        if n["title"].lower() == key or n["slug"] == key:
            return n
    hits = [n for n in lessons if key in n["title"].lower() or key in n["slug"]]
    if len(hits) == 1:
        return hits[0]
    if len(hits) > 1:
        print(f"  ! '{name}' matches {len(hits)} lessons — be more specific:")
        for h in hits[:8]:
            print(f"      {h['title']}")
    return None


def write_transcript(note: dict, cues: list[tuple[int, str]]) -> int:
    """Replace the Transcript section of a lesson note. Returns segment count."""
    merged = merge_cues(cues)
    block = "\n".join(f"@{hms(sec)} {text}" for sec, text in merged)

    body = note["body"]
    if "## Transcript" in body:
        head, _, rest = body.partition("## Transcript")
        nxt = rest.find("\n## ")
        tail = rest[nxt:] if nxt != -1 else "\n\n## Notes\n\n"
        body = f"{head}## Transcript\n\n{block}\n{tail}"
    else:
        body = body.rstrip() + f"\n\n## Transcript\n\n{block}\n"

    vault.write_note(
        rel=note["path"],
        title=note["title"],
        body=body,
        tags=note["tags"],
        lesson=note["lesson"],
        kind="lessons",
    )
    return len(merged)


def ingest_file(path: Path, lesson_name: str | None = None) -> bool:
    text = path.read_text(encoding="utf-8", errors="replace")
    cues = parse_srt(text) if path.suffix.lower() in (".srt", ".vtt") else parse_stamped(text)
    if not cues:
        print(f"  ! {path.name}: no timestamps found (need SRT/VTT or '@MM:SS text' lines)")
        return False

    name = lesson_name or path.stem
    note = find_lesson(name)
    if not note:
        print(f"  ! {path.name}: no lesson note matches '{name}'")
        return False

    count = write_transcript(note, cues)
    print(f"  ✓ {note['title']}  ←  {count} segments from {path.name}")
    return True


def main() -> int:
    ap = argparse.ArgumentParser(description="Ingest timestamped transcripts into lesson notes.")
    ap.add_argument("--lesson", help="Lesson title, slug, or distinctive substring")
    ap.add_argument("--srt", help="Path to a .srt / .vtt / stamped .txt file")
    ap.add_argument("--dir", help="Folder of transcripts, each named after its lesson")
    ap.add_argument("--status", action="store_true", help="Show index status and exit")
    args = ap.parse_args()

    if args.status:
        import ask
        st = ask.status()
        print("Vault:", vault.VAULT_ROOT)
        print(f"  lessons {st['lessons']} · notes {st['notes']} · chunks {st['chunks']}")
        print(f"  LLM configured: {st['configured']}" + (f" ({st['model']})" if st['configured'] else ""))
        with_ts = 0
        for n in vault.list_notes("lessons"):
            if re.search(r"^@\d{1,2}:\d{2}", n["body"], re.M):
                with_ts += 1
        print(f"  lessons with transcripts: {with_ts}")
        return 0

    if args.srt:
        ok = ingest_file(Path(args.srt), args.lesson)
        return 0 if ok else 1

    if args.dir:
        folder = Path(args.dir)
        if not folder.is_dir():
            print(f"Not a folder: {folder}")
            return 1
        files = [p for p in sorted(folder.iterdir()) if p.suffix.lower() in (".srt", ".vtt", ".txt")]
        if not files:
            print("No .srt / .vtt / .txt files in that folder.")
            return 1
        done = sum(1 for p in files if ingest_file(p))
        print(f"\n{done} / {len(files)} transcripts ingested.")
        return 0 if done else 1

    ap.print_help()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
