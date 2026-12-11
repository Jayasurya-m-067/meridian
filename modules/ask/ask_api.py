"""
ask_api.py — authenticated HTTP routes for the local Ask service.

The browser sends its Supabase access token. This server validates the token
with Supabase and reads Vault rows through the user's RLS-scoped API access;
it never uses a service-role key or the shared filesystem Vault for accounts.
"""

from __future__ import annotations

import json
import os
import re
from pathlib import Path
from typing import Any
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

import ask

MAX_BODY_BYTES = 32 * 1024
MAX_NOTES = 500
NOTE_COLUMNS = "path,title,body,tags,lesson,kind,updated_at"


class AskAPIError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


def _json(handler, code: int, payload: Any) -> None:
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(code)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.send_header("Cache-Control", "no-store")
    handler.send_header("Vary", "Authorization")
    handler.end_headers()
    handler.wfile.write(body)


def _body(handler) -> dict[str, Any]:
    try:
        length = int(handler.headers.get("Content-Length", "0") or "0")
    except ValueError as exc:
        raise AskAPIError(400, "Invalid request length.") from exc
    if length < 0:
        raise AskAPIError(400, "Invalid request length.")
    if length > MAX_BODY_BYTES:
        raise AskAPIError(413, "Request is too large.")
    if length == 0:
        return {}
    try:
        payload = json.loads(handler.rfile.read(length).decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError) as exc:
        raise AskAPIError(400, "Request body must be valid JSON.") from exc
    if not isinstance(payload, dict):
        raise AskAPIError(400, "Request body must be a JSON object.")
    return payload


def _supabase_config() -> tuple[str, str]:
    url = os.environ.get("MERIDIAN_SUPABASE_URL", "").strip()
    key = os.environ.get("MERIDIAN_SUPABASE_ANON_KEY", "").strip()
    if not url or not key:
        config_path = Path(__file__).resolve().parents[2] / "assets" / "js" / "supabase-config.js"
        try:
            source = config_path.read_text(encoding="utf-8")
        except OSError as exc:
            raise AskAPIError(503, "Supabase configuration is unavailable on the Ask server.") from exc
        url_match = re.search(r"""SUPABASE_URL\s*=\s*['"]([^'"]+)['"]""", source)
        key_match = re.search(r"""SUPABASE_ANON_KEY\s*=\s*['"]([^'"]+)['"]""", source)
        url = url or (url_match.group(1).strip() if url_match else "")
        key = key or (key_match.group(1).strip() if key_match else "")

    if not url.startswith("https://") or not key:
        raise AskAPIError(503, "Supabase URL and public anon key are required for private Ask.")
    return url.rstrip("/"), key


def _supabase_get(url: str, key: str, token: str) -> Any:
    request = Request(
        url,
        headers={
            "apikey": key,
            "Authorization": f"Bearer {token}",
            "Accept": "application/json",
        },
        method="GET",
    )
    try:
        with urlopen(request, timeout=15) as response:
            return json.loads(response.read().decode("utf-8"))
    except HTTPError as exc:
        if exc.code in (401, 403):
            raise AskAPIError(401, "Your session is invalid or expired. Sign in again.") from exc
        raise AskAPIError(502, "Supabase could not complete the private Ask request.") from exc
    except (URLError, TimeoutError, json.JSONDecodeError, UnicodeDecodeError) as exc:
        raise AskAPIError(503, "Supabase is unavailable; private Ask could not load your notes.") from exc


def _authenticated_context(handler) -> tuple[str, str, str, str]:
    authorization = handler.headers.get("Authorization", "")
    match = re.fullmatch(r"Bearer\s+([^\s]+)", authorization, re.IGNORECASE)
    if not match:
        raise AskAPIError(401, "Sign in to use private Ask.")

    token = match.group(1)
    base_url, anon_key = _supabase_config()
    user = _supabase_get(f"{base_url}/auth/v1/user", anon_key, token)
    if not isinstance(user, dict) or not user.get("id"):
        raise AskAPIError(401, "Your session is invalid or expired. Sign in again.")
    if not (user.get("email_confirmed_at") or user.get("confirmed_at")):
        raise AskAPIError(403, "Verify your email before using private Ask.")
    return token, str(user["id"]), base_url, anon_key


def _load_notes(token: str, user_id: str, base_url: str, anon_key: str) -> list[dict[str, Any]]:
    query = urlencode({
        "select": NOTE_COLUMNS,
        "user_id": f"eq.{user_id}",
        "kind": "in.(lessons,notes)",
        "order": "updated_at.desc",
        "limit": str(MAX_NOTES),
    })
    rows = _supabase_get(
        f"{base_url}/rest/v1/user_vault_notes?{query}",
        anon_key,
        token,
    )
    if not isinstance(rows, list) or any(not isinstance(row, dict) for row in rows):
        raise AskAPIError(502, "Supabase returned an invalid private-notes response.")
    return rows


def _private_notes(handler) -> list[dict[str, Any]]:
    token, user_id, base_url, anon_key = _authenticated_context(handler)
    return _load_notes(token, user_id, base_url, anon_key)


def handle(handler, parsed) -> bool:
    path = parsed.path
    if not path.startswith("/api/ask/"):
        return False

    if handler.command not in ("GET", "POST"):
        _json(handler, 405, {"error": "Method not allowed"})
        return True

    if handler.command == "GET" and path != "/api/ask/status":
        _json(handler, 404, {"error": "Unknown ask route"})
        return True
    if handler.command == "POST" and path not in (
        "/api/ask/query",
        "/api/ask/flashcards",
        "/api/ask/guide",
    ):
        _json(handler, 404, {"error": "Unknown ask route"})
        return True

    try:
        body = _body(handler) if handler.command == "POST" else {}
        notes = _private_notes(handler)
        if handler.command == "GET":
            status = ask.status(notes)
            status["note_limit_reached"] = len(notes) == MAX_NOTES
            _json(handler, 200, status)
            return True

        if path == "/api/ask/query":
            question = str(body.get("question") or "").strip()
            if not question:
                raise AskAPIError(400, "question is required")
            if len(question) > 2000:
                raise AskAPIError(400, "question must be 2000 characters or fewer")
            try:
                k = max(1, min(12, int(body.get("k") or 6)))
            except (TypeError, ValueError):
                k = 6
            use_llm = body.get("ai_mode") == "ai"
            history = body.get("history") if isinstance(body.get("history"), list) else []
            _json(handler, 200, ask.ask(question, k, notes=notes, use_llm=use_llm, history=history))
            return True

        if path == "/api/ask/flashcards":
            lesson_path = str(body.get("path") or "").strip()
            if not lesson_path:
                raise AskAPIError(400, "path is required")
            note = next(
                (n for n in notes if n.get("kind") == "lessons" and n.get("path") == lesson_path),
                None,
            )
            if note is None:
                raise AskAPIError(404, "Lesson not found in your workspace.")
            try:
                count = max(3, min(12, int(body.get("count") or 6)))
            except (TypeError, ValueError):
                count = 6
            use_llm = body.get("ai_mode") == "ai"
            _json(handler, 200, ask.flashcards(lesson_path, count, note=note, use_llm=use_llm))
            return True

        paths = body.get("paths")
        if not isinstance(paths, list) or not paths:
            raise AskAPIError(400, "paths[] is required")
        if len(paths) > 12:
            raise AskAPIError(400, "Select no more than 12 lessons.")
        lesson_paths = [
            str(note.get("path"))
            for note in notes
            if note.get("kind") == "lessons" and note.get("path") in paths
        ]
        title = str(body.get("title") or "Study guide").strip()[:160] or "Study guide"
        use_llm = body.get("ai_mode") == "ai"
        _json(handler, 200, ask.study_guide(lesson_paths, title, notes=notes, use_llm=use_llm))
        return True
    except AskAPIError as exc:
        _json(handler, exc.status, {"ok": False, "error": exc.message})
        return True
