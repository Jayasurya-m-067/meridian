"""
vault_api.py — HTTP routes for the Markdown vault.

Drop-in: server.py calls `vault_api.handle(self, parsed)` at the top of
do_GET / do_POST. It returns True when it has already written a response.

Routes
------
GET  /api/vault/stats
GET  /api/vault/notes?kind=notes|lessons|daily
GET  /api/vault/note?path=notes/foo.md
GET  /api/vault/backlinks?path=notes/foo.md
GET  /api/vault/search?q=cte
GET  /api/vault/daily?date=YYYY-MM-DD
POST /api/vault/note          {path?, title, body, tags[], lesson?, kind?}
POST /api/vault/delete        {path}
POST /api/vault/daily/append  {text, date?, section?}
POST /api/vault/import        {notes:[...]}      one-time JSON migration
POST /api/vault/seed-lessons  {videos:[...]}     one .md per lesson
GET  /api/vault/export.zip                       whole vault as a zip
"""

from __future__ import annotations

import io
import json
import urllib.parse
import zipfile
from typing import Any

import vault


def _json(handler, code: int, payload: Any) -> None:
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(code)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store")
    handler.end_headers()
    handler.wfile.write(body)


def _body(handler) -> dict:
    length = int(handler.headers.get("Content-Length", "0") or "0")
    if length <= 0:
        return {}
    try:
        return json.loads(handler.rfile.read(length).decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError):
        return {}


def _q(parsed) -> dict[str, str]:
    return {k: v[0] for k, v in urllib.parse.parse_qs(parsed.query).items()}


# --------------------------------------------------------------------------
# GET
# --------------------------------------------------------------------------

def handle_get(handler, parsed) -> bool:
    path = parsed.path
    if not path.startswith("/api/vault/"):
        return False
    q = _q(parsed)

    if path == "/api/vault/stats":
        _json(handler, 200, vault.stats())
        return True

    if path == "/api/vault/notes":
        kind = q.get("kind", "notes")
        _json(handler, 200, {"kind": kind, "notes": vault.list_notes(kind)})
        return True

    if path == "/api/vault/note":
        note = vault.read_note(q.get("path", ""))
        if not note:
            _json(handler, 404, {"error": "Note not found"})
            return True
        _json(handler, 200, {
            "note": note,
            "backlinks": vault.backlinks(note["path"]),
            "outgoing": vault.outgoing(note["path"]),
        })
        return True

    if path == "/api/vault/backlinks":
        _json(handler, 200, {"backlinks": vault.backlinks(q.get("path", ""))})
        return True

    if path == "/api/vault/search":
        _json(handler, 200, {"hits": vault.search(q.get("q", ""))})
        return True

    if path == "/api/vault/daily":
        _json(handler, 200, {"note": vault.ensure_daily(q.get("date"))})
        return True

    if path == "/api/vault/export.zip":
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
            for f in sorted(vault.VAULT_ROOT.rglob("*.md")):
                zf.write(f, f.relative_to(vault.VAULT_ROOT).as_posix())
        data = buf.getvalue()
        handler.send_response(200)
        handler.send_header("Content-Type", "application/zip")
        handler.send_header("Content-Disposition", 'attachment; filename="meridian-vault.zip"')
        handler.send_header("Content-Length", str(len(data)))
        handler.end_headers()
        handler.wfile.write(data)
        return True

    _json(handler, 404, {"error": "Unknown vault route"})
    return True


# --------------------------------------------------------------------------
# POST
# --------------------------------------------------------------------------

def handle_post(handler, parsed) -> bool:
    path = parsed.path
    if not path.startswith("/api/vault/"):
        return False

    if path == "/api/vault/note":
        b = _body(handler)
        title = str(b.get("title") or "").strip()
        if not title:
            _json(handler, 400, {"error": "title is required"})
            return True
        note = vault.write_note(
            rel=b.get("path") or None,
            title=title,
            body=str(b.get("body") or ""),
            tags=b.get("tags") or [],
            lesson=str(b.get("lesson") or ""),
            kind=str(b.get("kind") or "notes"),
        )
        _json(handler, 200, {"ok": True, "note": note})
        return True

    if path == "/api/vault/delete":
        b = _body(handler)
        ok = vault.delete_note(str(b.get("path") or ""))
        _json(handler, 200 if ok else 404, {"ok": ok})
        return True

    if path == "/api/vault/daily/append":
        b = _body(handler)
        text = str(b.get("text") or "").strip()
        if not text:
            _json(handler, 400, {"error": "text is required"})
            return True
        note = vault.append_daily(text, b.get("date"), b.get("section") or "What I got through")
        _json(handler, 200, {"ok": True, "note": note})
        return True

    if path == "/api/vault/import":
        b = _body(handler)
        added = vault.import_notes(b.get("notes") or [])
        _json(handler, 200, {"ok": True, "added": added, "stats": vault.stats()})
        return True

    if path == "/api/vault/seed-lessons":
        b = _body(handler)
        added = vault.seed_lessons(b.get("videos") or [])
        _json(handler, 200, {"ok": True, "added": added, "stats": vault.stats()})
        return True

    _json(handler, 404, {"error": "Unknown vault route"})
    return True


def handle(handler, parsed) -> bool:
    """Single entry point — dispatches on method."""
    if handler.command == "GET":
        return handle_get(handler, parsed)
    if handler.command == "POST":
        return handle_post(handler, parsed)
    return False
