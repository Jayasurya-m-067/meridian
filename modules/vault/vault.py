"""
vault.py — Notes as real Markdown files on disk.

Design contract
---------------
* One note = one .md file. No database, no JSON blob.
* Frontmatter is a flat key: value block (no YAML dependency).
* [[Wikilinks]] resolve by title first, then by slug.
* Backlinks are computed by scanning, never stored — so they cannot go stale.
* The vault is a plain folder: `git init` it, open it in Obsidian, done.

Layout
------
    vault/
      notes/<slug>.md          user notes
      lessons/<slug>.md        one per indexed lesson (frontmatter + transcript)
      daily/YYYY-MM-DD.md      the session log, auto-opened after a focus block
"""

from __future__ import annotations

import datetime as _dt
import json
import os
import re
import unicodedata
from pathlib import Path
from typing import Any, Iterable

# --------------------------------------------------------------------------
# Paths
# --------------------------------------------------------------------------

APP_ROOT = Path(__file__).resolve().parents[2]
VAULT_ROOT = Path(os.environ.get("MERIDIAN_VAULT", APP_ROOT / "vault")).resolve()

NOTES_DIR = VAULT_ROOT / "notes"
LESSONS_DIR = VAULT_ROOT / "lessons"
DAILY_DIR = VAULT_ROOT / "daily"

for _d in (NOTES_DIR, LESSONS_DIR, DAILY_DIR):
    _d.mkdir(parents=True, exist_ok=True)


# --------------------------------------------------------------------------
# Frontmatter
# --------------------------------------------------------------------------

_FM_RE = re.compile(r"\A---\r?\n(.*?)\r?\n---\r?\n?", re.S)


def parse_frontmatter(text: str) -> tuple[dict[str, Any], str]:
    """Split a markdown file into (frontmatter dict, body)."""
    m = _FM_RE.match(text)
    if not m:
        return {}, text
    meta: dict[str, Any] = {}
    for line in m.group(1).splitlines():
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if ":" not in line:
            continue
        key, _, val = line.partition(":")
        key = key.strip()
        val = val.strip()
        if not key:
            continue
        # Lists are written as `tags: a, b, c`
        if key in ("tags", "lessons", "cards"):
            meta[key] = [v.strip() for v in val.split(",") if v.strip()]
        else:
            meta[key] = val
    return meta, text[m.end():]


def dump_frontmatter(meta: dict[str, Any]) -> str:
    lines = ["---"]
    for key, val in meta.items():
        if val is None or val == "" or val == []:
            continue
        if isinstance(val, (list, tuple)):
            lines.append(f"{key}: {', '.join(str(v) for v in val)}")
        else:
            lines.append(f"{key}: {val}")
    lines.append("---")
    return "\n".join(lines) + "\n\n"


# --------------------------------------------------------------------------
# Slugs
# --------------------------------------------------------------------------

def slugify(text: str) -> str:
    """'Why CTEs beat nested subqueries' -> 'why-ctes-beat-nested-subqueries'."""
    text = unicodedata.normalize("NFKD", str(text))
    text = text.encode("ascii", "ignore").decode("ascii")
    text = re.sub(r"[^\w\s-]", "", text).strip().lower()
    text = re.sub(r"[\s_-]+", "-", text)
    return text.strip("-")[:80] or "untitled"


def _safe_path(rel: str) -> Path:
    """Resolve a vault-relative path, refusing anything that escapes the vault."""
    target = (VAULT_ROOT / rel).resolve()
    target.relative_to(VAULT_ROOT)  # raises ValueError on traversal
    return target


# --------------------------------------------------------------------------
# Note records
# --------------------------------------------------------------------------

def _read_file(path: Path) -> dict[str, Any]:
    text = path.read_text(encoding="utf-8", errors="replace")
    meta, body = parse_frontmatter(text)
    rel = path.relative_to(VAULT_ROOT).as_posix()
    stat = path.stat()
    return {
        "path": rel,
        "slug": path.stem,
        "title": meta.get("title") or path.stem.replace("-", " ").title(),
        "tags": meta.get("tags") or [],
        "lesson": meta.get("lesson") or "",
        "created": meta.get("created") or "",
        "updated": meta.get("updated") or _dt.datetime.fromtimestamp(stat.st_mtime).isoformat(timespec="seconds"),
        "body": body,
        "excerpt": _excerpt(body),
        "words": len(body.split()),
        "mtime": stat.st_mtime,
    }


def _excerpt(body: str, limit: int = 150) -> str:
    """First meaningful prose line, stripped of markdown syntax."""
    for raw in body.splitlines():
        line = raw.strip()
        if not line or line.startswith(("#", ">", "---", "|", "```")):
            continue
        line = re.sub(r"\[\[([^\]]+)\]\]", r"\1", line)
        line = re.sub(r"[*_`]", "", line)
        line = re.sub(r"@\d{1,2}:\d{2}(?::\d{2})?", "", line).strip()
        if line:
            return line[:limit] + ("…" if len(line) > limit else "")
    return ""


def list_notes(kind: str = "notes") -> list[dict[str, Any]]:
    """All notes in a folder, newest-updated first. `kind` is notes|lessons|daily."""
    folder = {"notes": NOTES_DIR, "lessons": LESSONS_DIR, "daily": DAILY_DIR}.get(kind, NOTES_DIR)
    out = []
    for path in sorted(folder.glob("*.md")):
        try:
            out.append(_read_file(path))
        except OSError:
            continue
    out.sort(key=lambda n: n["mtime"], reverse=True)
    return out


def read_note(rel: str) -> dict[str, Any] | None:
    try:
        path = _safe_path(rel)
    except ValueError:
        return None
    if not path.is_file() or path.suffix != ".md":
        return None
    return _read_file(path)


def write_note(
    *,
    rel: str | None = None,
    title: str,
    body: str,
    tags: Iterable[str] | None = None,
    lesson: str = "",
    kind: str = "notes",
) -> dict[str, Any]:
    """Create or update a note. Returns the saved record."""
    now = _dt.datetime.now().isoformat(timespec="seconds")

    if rel:
        path = _safe_path(rel)
        existing = _read_file(path) if path.is_file() else None
        created = (existing or {}).get("created") or now
    else:
        folder = {"notes": NOTES_DIR, "lessons": LESSONS_DIR, "daily": DAILY_DIR}.get(kind, NOTES_DIR)
        slug = slugify(title)
        path = folder / f"{slug}.md"
        n = 2
        while path.exists():
            path = folder / f"{slug}-{n}.md"
            n += 1
        created = now

    meta = {
        "title": title.strip() or "Untitled note",
        "tags": list(tags or []),
        "lesson": lesson,
        "created": created,
        "updated": now,
    }
    path.write_text(dump_frontmatter(meta) + body.strip() + "\n", encoding="utf-8")
    return _read_file(path)


def delete_note(rel: str) -> bool:
    try:
        path = _safe_path(rel)
    except ValueError:
        return False
    if path.is_file() and path.suffix == ".md":
        path.unlink()
        return True
    return False


# --------------------------------------------------------------------------
# Wikilinks + backlinks
# --------------------------------------------------------------------------

_WIKI_RE = re.compile(r"\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]")


def extract_links(body: str) -> list[str]:
    """Every [[Target]] in a body, de-duplicated, order preserved."""
    seen, out = set(), []
    for m in _WIKI_RE.finditer(body):
        target = m.group(1).strip()
        key = target.lower()
        if key and key not in seen:
            seen.add(key)
            out.append(target)
    return out


def _title_index() -> dict[str, str]:
    """lowercased title -> vault-relative path, across notes and lessons."""
    idx: dict[str, str] = {}
    for kind in ("notes", "lessons"):
        for n in list_notes(kind):
            idx.setdefault(n["title"].lower(), n["path"])
            idx.setdefault(n["slug"].lower(), n["path"])
    return idx


def resolve_link(target: str) -> str | None:
    """[[Some Note]] -> 'notes/some-note.md', or None if it does not exist."""
    idx = _title_index()
    key = target.strip().lower()
    return idx.get(key) or idx.get(slugify(key))


def backlinks(rel: str) -> list[dict[str, Any]]:
    """Which notes reference this one. Computed live, so it is never stale."""
    note = read_note(rel)
    if not note:
        return []
    needles = {note["title"].lower(), note["slug"].lower()}
    out = []
    for kind in ("notes", "lessons"):
        for other in list_notes(kind):
            if other["path"] == rel:
                continue
            for target in extract_links(other["body"]):
                if target.lower() in needles or slugify(target) in needles:
                    out.append({
                        "path": other["path"],
                        "title": other["title"],
                        "excerpt": other["excerpt"],
                        "kind": kind,
                    })
                    break
    return out


def outgoing(rel: str) -> list[dict[str, Any]]:
    """Links this note points at, with resolution status."""
    note = read_note(rel)
    if not note:
        return []
    out = []
    for target in extract_links(note["body"]):
        resolved = resolve_link(target)
        out.append({"target": target, "path": resolved, "exists": bool(resolved)})
    return out


# --------------------------------------------------------------------------
# Daily note — the session log
# --------------------------------------------------------------------------

def daily_path(date: str | None = None) -> Path:
    date = date or _dt.date.today().isoformat()
    return DAILY_DIR / f"{date}.md"


def ensure_daily(date: str | None = None) -> dict[str, Any]:
    """Open today's note, creating it with a session-log skeleton if absent."""
    date = date or _dt.date.today().isoformat()
    path = daily_path(date)
    if not path.exists():
        pretty = _dt.date.fromisoformat(date).strftime("%A %d %B %Y")
        body = (
            f"# {pretty}\n\n"
            "## Sessions\n\n"
            "<!-- focus sessions append here automatically -->\n\n"
            "## What I got through\n\n"
            "## Open questions\n\n"
        )
        path.write_text(
            dump_frontmatter({"title": pretty, "tags": ["daily"], "created": date, "updated": date}) + body,
            encoding="utf-8",
        )
    return _read_file(path)


def append_daily(text: str, date: str | None = None, section: str = "What I got through") -> dict[str, Any]:
    """Append a line under a named section of the daily note."""
    date = date or _dt.date.today().isoformat()
    ensure_daily(date)
    path = daily_path(date)
    content = path.read_text(encoding="utf-8")
    meta, body = parse_frontmatter(content)

    stamp = _dt.datetime.now().strftime("%H:%M")
    entry = f"- **{stamp}** — {text.strip()}\n"

    heading = f"## {section}"
    if heading in body:
        # Insert at the end of that section (before the next ## or EOF)
        start = body.index(heading) + len(heading)
        nxt = body.find("\n## ", start)
        insert_at = len(body) if nxt == -1 else nxt + 1
        body = body[:insert_at].rstrip("\n") + "\n" + entry + "\n" + body[insert_at:]
    else:
        body = body.rstrip("\n") + f"\n\n{heading}\n\n{entry}"

    meta["updated"] = _dt.datetime.now().isoformat(timespec="seconds")
    path.write_text(dump_frontmatter(meta) + body.lstrip("\n"), encoding="utf-8")
    return _read_file(path)


# --------------------------------------------------------------------------
# Search
# --------------------------------------------------------------------------

def search(query: str, limit: int = 40) -> list[dict[str, Any]]:
    """Substring search across title, tags and body. Cheap and predictable."""
    q = (query or "").strip().lower()
    if not q:
        return []
    hits = []
    for kind in ("notes", "lessons", "daily"):
        for n in list_notes(kind):
            hay = f"{n['title']} {' '.join(n['tags'])} {n['body']}".lower()
            if q not in hay:
                continue
            score = 0
            if q in n["title"].lower():
                score += 10
            if any(q in t.lower() for t in n["tags"]):
                score += 5
            score += min(hay.count(q), 8)
            hits.append({**n, "kind": kind, "score": score})
    hits.sort(key=lambda h: (-h["score"], -h["mtime"]))
    return hits[:limit]


# --------------------------------------------------------------------------
# Seeding — turn the existing JSON notes into real files, once
# --------------------------------------------------------------------------

def import_notes(notes: list[dict[str, Any]]) -> int:
    """One-time migration from the old JSON note array. Idempotent by title."""
    existing = {n["title"].lower() for n in list_notes("notes")}
    added = 0
    for n in notes:
        title = str(n.get("title") or "").strip()
        if not title or title.lower() in existing:
            continue
        body_parts = []
        raw_body = n.get("body")
        # A body may be a plain string or the old block array. Iterating a
        # string yields characters, which silently shreds the note — so the
        # string case is handled first and on its own.
        if isinstance(raw_body, str):
            body_parts.append(raw_body)
        else:
            for block in raw_body or []:
                if isinstance(block, str):
                    body_parts.append(block)
                elif isinstance(block, dict):
                    if block.get("h"):
                        body_parts.append(f"## {block['h']}")
                    elif block.get("quote"):
                        body_parts.append(f"> {block['quote']}")
                    elif block.get("callout"):
                        body_parts.append(f"> [!note] {block['callout']}")
        write_note(
            title=title,
            body="\n\n".join(body_parts) or n.get("excerpt", ""),
            tags=n.get("tags") or [],
            lesson=n.get("relPath") or "",
        )
        existing.add(title.lower())
        added += 1
    return added


def seed_lessons(videos: list[dict[str, Any]]) -> int:
    """One .md per indexed lesson, so [[links]] and citations have a target."""
    existing = {n["slug"] for n in list_notes("lessons")}
    added = 0
    for v in videos:
        rel_path = v.get("relPath") or ""
        if not rel_path:
            continue
        slug = slugify(f"{v.get('track','')}-{v.get('n','')}-{v.get('t','')}")
        if slug in existing:
            continue
        title = f"{v.get('n','')} · {v.get('t','')}".strip(" ·")
        body = (
            f"# {title}\n\n"
            f"**Track** {v.get('roadmap') or v.get('track','')}  \n"
            f"**Phase** {v.get('folder','')}  \n"
            f"**Duration** {v.get('dur','')}  \n"
            f"**File** `{rel_path}`\n\n"
            "## Transcript\n\n"
            "<!-- run modules/ask/ingest.py to add timestamped transcript chunks -->\n\n"
            "## Notes\n\n"
        )
        path = LESSONS_DIR / f"{slug}.md"
        path.write_text(
            dump_frontmatter({
                "title": title,
                "tags": ["lesson", (v.get("track") or "").lower()],
                "lesson": rel_path,
                "created": v.get("dateStart") or "",
                "updated": _dt.date.today().isoformat(),
            }) + body,
            encoding="utf-8",
        )
        existing.add(slug)
        added += 1
    return added


def stats() -> dict[str, Any]:
    notes = list_notes("notes")
    lessons = list_notes("lessons")
    daily = list_notes("daily")
    links = sum(len(extract_links(n["body"])) for n in notes + lessons)
    return {
        "root": str(VAULT_ROOT),
        "notes": len(notes),
        "lessons": len(lessons),
        "daily": len(daily),
        "links": links,
        "words": sum(n["words"] for n in notes),
    }
