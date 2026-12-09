"""
ask.py — ask-my-notes with citations.

The hard requirement: an answer may only cite a lesson + timestamp that
exists in the user's own material. That is enforced structurally, not by
prompting alone:

  1. RETRIEVE   lexical BM25 over chunks built from vault/lessons/*.md
                and vault/notes/*.md. Each chunk carries a real
                (lesson, start_sec, end_sec) provenance tuple.
  2. GATE       if the best chunk covers too little of the question, refuse before
                the model is ever called. No sources -> no answer.
  3. GENERATE   the model sees ONLY the retrieved chunks, numbered.
                It must answer with [n] markers referring to those numbers.
  4. VALIDATE   every [n] is checked against the retrieved set. Markers
                that do not resolve are stripped. If nothing survives,
                the answer is downgraded to "not found in your material".
  5. CITE       the response returns the exact chunk text + timestamp for
                each surviving marker, so the UI can show the receipt.

The model can therefore be wrong about the content, but it cannot
manufacture a citation: an unresolvable marker never reaches the client.

Provider: any OpenAI-compatible chat endpoint. Configure with env vars —
    MERIDIAN_LLM_BASE   default https://api.openai.com/v1
    MERIDIAN_LLM_KEY    required for answers (never sent to the browser)
    MERIDIAN_LLM_MODEL  default gpt-4o-mini
"""

from __future__ import annotations

import json
import math
import os
import re
import urllib.error
import urllib.request
from dataclasses import dataclass, field
from typing import Any

import vault

# --------------------------------------------------------------------------
# Config
# --------------------------------------------------------------------------

LLM_BASE = os.environ.get("MERIDIAN_LLM_BASE", "https://api.openai.com/v1").rstrip("/")
LLM_KEY = os.environ.get("MERIDIAN_LLM_KEY", "").strip()
LLM_MODEL = os.environ.get("MERIDIAN_LLM_MODEL", "gpt-4o-mini")

# Relevance gate. Coverage is the fraction of the query's content words that
# appear in the best chunk — bounded 0..1, so it means the same thing for a
# three-word question and a twenty-word one. 0.5 means "at least half of what
# you asked about is actually in the passage".
MIN_COVERAGE = float(os.environ.get("MERIDIAN_MIN_COVERAGE", "0.5"))
TOP_K = int(os.environ.get("MERIDIAN_TOP_K", "6"))
CHUNK_WORDS = 180
CHUNK_OVERLAP = 40


# --------------------------------------------------------------------------
# Chunking
# --------------------------------------------------------------------------

@dataclass
class Chunk:
    id: int
    text: str
    lesson: str          # human title
    path: str            # vault-relative path
    start_sec: int
    end_sec: int
    kind: str            # lesson | note
    tokens: list[str] = field(default_factory=list)

    def cite(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "lesson": self.lesson,
            "path": self.path,
            "start_sec": self.start_sec,
            "end_sec": self.end_sec,
            "start": hms(self.start_sec),
            "end": hms(self.end_sec),
            "kind": self.kind,
            "text": self.text.strip(),
        }


def hms(sec: int) -> str:
    sec = max(0, int(sec))
    h, m, s = sec // 3600, (sec % 3600) // 60, sec % 60
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m:02d}:{s:02d}"


_TS_LINE = re.compile(r"^\s*\[?@?(\d{1,2}:\d{2}(?::\d{2})?)\]?\s*(.*)$")


def _sec(ts: str) -> int:
    parts = [int(p) for p in ts.split(":")]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    return 0


def _tokenize(text: str) -> list[str]:
    return [t for t in re.findall(r"[a-z0-9]+", text.lower()) if len(t) > 1]


def _citable_body(body: str) -> str:
    """Strip the lesson header block so metadata is never indexed as content.

    A seeded lesson starts with `# title`, then a `**Track** … **File** …`
    block. Those lines are navigation, not teaching material — indexing them
    makes every lesson match every query on words like "Data" and "Roadmap".
    Only the Transcript and Notes sections are citable.
    """
    if "## Transcript" in body:
        body = body.split("## Transcript", 1)[1]
    # drop the leading metadata block if it survived
    lines = []
    for line in body.splitlines():
        if re.match(r"^\*\*(Track|Phase|Duration|File)\*\*", line.strip()):
            continue
        if line.strip().startswith("<!--"):
            continue
        lines.append(line)
    return "\n".join(lines).strip()


def _chunk_lesson(note: dict[str, Any], start_id: int) -> list[Chunk]:
    """Split a lesson body into timestamped chunks.

    A transcript written as `@12:30 text` lines is chunked by timestamp so
    every chunk has a real start/end. A lesson with no transcript produces
    NO chunks — there is nothing to cite, and pretending otherwise is how
    an agent ends up citing a filename.
    """
    body = _citable_body(note.get("body") or "")
    title = note.get("title") or note.get("slug", "")
    path = note.get("path", "")
    out: list[Chunk] = []

    stamped = []
    for line in body.splitlines():
        m = _TS_LINE.match(line)
        if m and ":" in m.group(1):
            stamped.append((_sec(m.group(1)), m.group(2).strip()))

    if len(stamped) >= 3:
        buf: list[str] = []
        buf_start = stamped[0][0]
        words = 0
        for sec, text in stamped:
            if not text:
                continue
            buf.append(text)
            words += len(text.split())
            if words >= CHUNK_WORDS:
                out.append(Chunk(
                    id=start_id + len(out), text=" ".join(buf), lesson=title, path=path,
                    start_sec=buf_start, end_sec=sec, kind="lesson",
                ))
                # overlap: keep the tail so a sentence spanning the cut survives
                tail = " ".join(buf).split()[-CHUNK_OVERLAP:]
                buf = [" ".join(tail)]
                buf_start = sec
                words = len(tail)
        if buf and " ".join(buf).strip():
            out.append(Chunk(
                id=start_id + len(out), text=" ".join(buf), lesson=title, path=path,
                start_sec=buf_start, end_sec=stamped[-1][0], kind="lesson",
            ))
        return out

    # no timestamps: only index real prose. A lesson whose body is just a
    # header and an empty Transcript placeholder has nothing to cite.
    words = body.split()
    if len(words) < 25:
        return out
    step = CHUNK_WORDS - CHUNK_OVERLAP
    for i in range(0, len(words), step):
        piece = " ".join(words[i:i + CHUNK_WORDS])
        if not piece.strip():
            continue
        out.append(Chunk(
            id=start_id + len(out), text=piece, lesson=title, path=path,
            start_sec=0, end_sec=0, kind="lesson",
        ))
    return out


def _chunk_note(note: dict[str, Any], start_id: int) -> list[Chunk]:
    body = note.get("body") or ""
    words = body.split()
    out: list[Chunk] = []
    step = CHUNK_WORDS - CHUNK_OVERLAP
    for i in range(0, max(len(words), 1), step):
        piece = " ".join(words[i:i + CHUNK_WORDS])
        if not piece.strip():
            continue
        out.append(Chunk(
            id=start_id + len(out), text=piece,
            lesson=note.get("title") or note.get("slug", ""),
            path=note.get("path", ""), start_sec=0, end_sec=0, kind="note",
        ))
    return out


_CACHE: dict[str, Any] = {"sig": None, "chunks": [], "df": {}, "avgdl": 0.0}


def _signature() -> str:
    parts = []
    for kind in ("lessons", "notes"):
        for n in vault.list_notes(kind):
            parts.append(f"{n['path']}:{n['mtime']}")
    return "|".join(sorted(parts))


def _make_index(notes: list[dict[str, Any]]) -> tuple[list[Chunk], dict[str, int], float]:
    chunks: list[Chunk] = []
    for note in notes:
        if note.get("kind") == "lessons":
            chunks.extend(_chunk_lesson(note, len(chunks)))
        elif note.get("kind") == "notes":
            chunks.extend(_chunk_note(note, len(chunks)))

    df: dict[str, int] = {}
    for c in chunks:
        c.tokens = _tokenize(c.text)
        for t in set(c.tokens):
            df[t] = df.get(t, 0) + 1
    avgdl = (sum(len(c.tokens) for c in chunks) / len(chunks)) if chunks else 0.0
    return chunks, df, avgdl


def build_index(force: bool = False) -> list[Chunk]:
    """Chunk the local vault. Rebuilt only when a file changes."""
    sig = _signature()
    if not force and _CACHE["sig"] == sig:
        return _CACHE["chunks"]

    notes = vault.list_notes("lessons") + vault.list_notes("notes")
    chunks, df, avgdl = _make_index(notes)

    _CACHE.update({
        "sig": sig,
        "chunks": chunks,
        "df": df,
        "avgdl": avgdl,
    })
    return chunks


# --------------------------------------------------------------------------
# BM25 retrieval
# --------------------------------------------------------------------------

def _retrieve_from_index(
    query: str,
    k: int,
    chunks: list[Chunk],
    df: dict[str, int],
    average_length: float,
) -> list[tuple[Chunk, float]]:
    if not chunks:
        return []
    q = _tokenize(query)
    if not q:
        return []

    avgdl = average_length or 1.0
    N = len(chunks)
    k1, b = 1.5, 0.75

    scored: list[tuple[Chunk, float]] = []
    for c in chunks:
        dl = len(c.tokens) or 1
        tf: dict[str, int] = {}
        for t in c.tokens:
            tf[t] = tf.get(t, 0) + 1
        score = 0.0
        for term in q:
            if term not in tf:
                continue
            idf = math.log(1 + (N - df.get(term, 0) + 0.5) / (df.get(term, 0) + 0.5))
            num = tf[term] * (k1 + 1)
            den = tf[term] + k1 * (1 - b + b * dl / avgdl)
            score += idf * num / den
        if score > 0:
            scored.append((c, score))

    scored.sort(key=lambda x: -x[1])
    return scored[:k]


def retrieve(query: str, k: int = TOP_K) -> list[tuple[Chunk, float]]:
    chunks = build_index()
    return _retrieve_from_index(query, k, chunks, _CACHE["df"], _CACHE["avgdl"])


# Words that carry no topical signal. A query made only of these is not a
# question about the material, and must not be answered from it.
_STOP = {
    "the", "a", "an", "is", "are", "was", "were", "be", "been", "being",
    "what", "which", "who", "whom", "whose", "when", "where", "why", "how",
    "do", "does", "did", "doing", "done", "have", "has", "had", "having",
    "i", "me", "my", "we", "our", "you", "your", "it", "its", "this", "that",
    "these", "those", "and", "or", "but", "if", "then", "than", "so", "as",
    "of", "in", "on", "at", "to", "for", "with", "about", "from", "by",
    "can", "could", "should", "would", "will", "shall", "may", "might",
    "there", "here", "not", "no", "yes", "any", "all", "some", "more",
    "most", "other", "into", "over", "under", "between", "through",
    "difference", "between", "explain", "tell", "give", "show", "mean",
    "means", "meaning", "define", "definition", "learn", "learned", "learnt",
    "note", "noted", "notes", "say", "said", "says", "get", "got",
}


def _content_terms(query: str) -> list[str]:
    return [t for t in _tokenize(query) if t not in _STOP]


def coverage(query: str, chunk: Chunk) -> float:
    """Fraction of the query's content words that actually appear in a chunk.

    BM25 scores are not comparable across queries — a long query inflates
    every score, so a fixed threshold either passes everything or nothing.
    Coverage is bounded 0..1 and means the same thing for every query, which
    is what a relevance gate needs.
    """
    terms = _content_terms(query)
    if not terms:
        return 0.0
    have = set(chunk.tokens)
    return sum(1 for t in terms if t in have) / len(terms)


def _is_grounded(
    query: str,
    hits: list[tuple[Chunk, float]],
    df: dict[str, int],
    chunk_count: int,
) -> tuple[bool, float]:
    """Decide whether the material can answer this at all."""
    if not hits:
        return False, 0.0
    terms = _content_terms(query)
    if not terms:
        return False, 0.0
    best = max(coverage(query, c) for c, _ in hits)
    # A single distinctive term is enough only if it is rare in the corpus.
    N = max(chunk_count, 1)
    rare_hit = any(
        t in set(hits[0][0].tokens) and df.get(t, 0) / N < 0.02
        for t in terms
    )
    ok = best >= MIN_COVERAGE or (rare_hit and best >= 0.34)
    return ok, best


def is_grounded(query: str, hits: list[tuple[Chunk, float]]) -> tuple[bool, float]:
    return _is_grounded(query, hits, _CACHE["df"], len(_CACHE["chunks"]))


# --------------------------------------------------------------------------
# LLM call
# --------------------------------------------------------------------------

SYSTEM = """You answer questions using ONLY the numbered sources provided.

Rules, in order of importance:
1. Every factual sentence must end with one or more source markers like [1] or [2][3].
2. Use ONLY the numbers that appear in the sources. Never invent a number.
3. If the sources do not contain the answer, reply exactly:
   NOT_FOUND: <one sentence on what is missing>
4. Never use outside knowledge. Never guess a timestamp.
5. Be concise: 2-5 sentences, or a short list. No preamble, no restating the question.
6. If sources disagree, say so and cite both."""


def _llm(messages: list[dict[str, str]], max_tokens: int = 700, temperature: float = 0.1) -> str:
    if not LLM_KEY:
        raise RuntimeError("MERIDIAN_LLM_KEY is not set on the server")
    payload = json.dumps({
        "model": LLM_MODEL,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }).encode("utf-8")
    req = urllib.request.Request(
        f"{LLM_BASE}/chat/completions",
        data=payload,
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {LLM_KEY}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as res:
            data = json.loads(res.read().decode("utf-8"))
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:400]
        raise RuntimeError(f"LLM HTTP {e.code}: {detail}") from e
    except urllib.error.URLError as e:
        raise RuntimeError(f"LLM unreachable: {e.reason}") from e
    return (data.get("choices") or [{}])[0].get("message", {}).get("content", "").strip()


# --------------------------------------------------------------------------
# Citation validation
# --------------------------------------------------------------------------

_MARK = re.compile(r"\[(\d{1,2})\]")


def validate(answer: str, sources: list[Chunk]) -> tuple[str, list[dict[str, Any]], list[int]]:
    """Strip markers that do not resolve. Return (clean text, citations, dropped).

    The model is shown sources numbered 1..N in prompt order, NOT by their
    internal chunk id. So a marker [2] means "the second source I was given".
    Validating against chunk.id would reject every correct citation — this
    maps prompt position -> chunk, which is the only correct check.
    """
    by_pos = {i + 1: c for i, c in enumerate(sources)}
    used: list[int] = []
    dropped: list[int] = []

    def repl(m: re.Match) -> str:
        n = int(m.group(1))
        if n in by_pos:
            if n not in used:
                used.append(n)
            return m.group(0)
        dropped.append(n)
        return ""

    clean = _MARK.sub(repl, answer)
    clean = re.sub(r"\s{2,}", " ", clean).strip()
    clean = re.sub(r"\s+([.,;:])", r"\1", clean)

    cites = [by_pos[n].cite() for n in used if n in by_pos]
    return clean, cites, dropped


# --------------------------------------------------------------------------
# Public API
# --------------------------------------------------------------------------

def _local_answer(question: str, sources: list[Chunk]) -> str:
    q_terms = set(_content_terms(question))
    lines = []
    for idx, c in enumerate(sources[:4], 1):
        sents = [s.strip() for s in re.split(r"(?<=[.!?])\s+|\n+", c.text) if len(s.strip()) > 15]
        best = max(sents, key=lambda s: len(q_terms & set(_tokenize(s))), default=c.text.strip()[:220])
        best = best[:240].rstrip()
        lines.append(f"- {best} [{idx}]")
    return "\n".join(lines) if lines else f"{sources[0].text.strip()[:240]} [1]"


def ask(
    question: str,
    k: int = TOP_K,
    notes: list[dict[str, Any]] | None = None,
    use_llm: bool = True,
) -> dict[str, Any]:
    question = (question or "").strip()
    if not question:
        return {"ok": False, "error": "Ask a question first."}

    if notes is None:
        hits = retrieve(question, k)
        df = _CACHE["df"]
        chunk_count = len(_CACHE["chunks"])
    else:
        chunks, df, average_length = _make_index(notes)
        hits = _retrieve_from_index(question, k, chunks, df, average_length)
        chunk_count = len(chunks)
    grounded, cov = _is_grounded(question, hits, df, chunk_count)
    if not grounded:
        return {
            "ok": True,
            "answer": "",
            "found": False,
            "reason": (
                "Nothing in your lessons or notes covers that. "
                f"Best match covered {int(cov * 100)}% of the question."
            ),
            "citations": [],
            "sources": [c.cite() for c, _ in hits[:4]],
            "dropped": [],
            "coverage": round(cov, 2),
        }

    sources = [c for c, _ in hits]
    blocks = []
    for idx, c in enumerate(sources, 1):
        where = f"{c.lesson} @ {hms(c.start_sec)}" if c.kind == "lesson" else f"note: {c.lesson}"
        blocks.append(f"[{idx}] ({where})\n{c.text.strip()}")
    context = "\n\n".join(blocks)

    if use_llm:
        try:
            raw = _llm([
                {"role": "system", "content": SYSTEM},
                {"role": "user", "content": f"SOURCES\n\n{context}\n\nQUESTION\n{question}"},
            ])
        except RuntimeError:
            raw = _local_answer(question, sources)
    else:
        raw = _local_answer(question, sources)

    if raw.startswith("NOT_FOUND"):
        return {
            "ok": True,
            "answer": "",
            "found": False,
            "reason": raw.replace("NOT_FOUND:", "").strip() or "Not covered by your material.",
            "citations": [],
            "sources": [c.cite() for c in sources],
            "dropped": [],
        }

    clean, cites, dropped = validate(raw, sources)

    # An answer with no surviving citation is not trustworthy — downgrade it.
    if not cites:
        return {
            "ok": True,
            "answer": "",
            "found": False,
            "reason": "The model produced an answer but could not tie it to a source, so it was withheld.",
            "citations": [],
            "sources": [c.cite() for c in sources],
            "dropped": dropped,
        }

    return {
        "ok": True,
        "answer": clean,
        "found": True,
        "citations": cites,
        "sources": [c.cite() for c in sources],
        "dropped": dropped,
    }


# --------------------------------------------------------------------------
# Flashcards from a lesson
# --------------------------------------------------------------------------

CARD_SYSTEM = """You write spaced-repetition flashcards from a transcript.

Return ONLY a JSON array. Each item:
{"q": "question", "a": "answer", "ts": "MM:SS"}

Rules:
- 5 to 8 cards. One idea per card.
- The question must be answerable from the transcript alone.
- "ts" must be a timestamp that appears in the transcript, copied exactly.
- No cloze syntax, no markdown, no commentary outside the JSON."""


def flashcards(
    path: str,
    count: int = 6,
    note: dict[str, Any] | None = None,
    use_llm: bool = True,
) -> dict[str, Any]:
    if note is None:
        note = vault.read_note(path)
    if not note:
        return {"ok": False, "error": "Lesson not found"}

    body = note.get("body") or ""
    stamped = [(_sec(m.group(1)), m.group(2)) for m in
               (_TS_LINE.match(l) for l in body.splitlines()) if m and m.group(2).strip()]
    if not stamped:
        return {
            "ok": False,
            "error": "This lesson has no timestamped transcript yet.",
            "hint": "Run modules/ask/ingest.py to add one, or paste a transcript into the lesson file.",
        }

    # Feed a spread of the transcript, not just the opening.
    step = max(1, len(stamped) // 24)
    sample = "\n".join(f"@{hms(s)} {t}" for s, t in stamped[::step][:24])

    if use_llm:
        try:
            raw = _llm([
                {"role": "system", "content": CARD_SYSTEM},
                {"role": "user", "content": f"LESSON: {note['title']}\n\nTRANSCRIPT SAMPLE\n{sample}\n\nWrite {count} cards."},
            ], max_tokens=900, temperature=0.2)
            cards = _parse_json_array(raw)
        except RuntimeError:
            cards = []
    else:
        cards = []
    if not cards:
        cards = [
            {
                "q": f"What key point is covered in {note['title']} at @{hms(s)}?",
                "a": txt[:200],
                "ts": hms(s),
            }
            for s, txt in stamped[:max(1, min(count, 6))]
        ]
    if not cards:
        return {"ok": False, "error": "The model did not return usable cards. Try again."}

    # Validate every timestamp against the real transcript.
    real = {hms(s) for s, _ in stamped}
    out = []
    for c in cards:
        if not isinstance(c, dict):
            continue
        q = str(c.get("q") or "").strip()
        a = str(c.get("a") or "").strip()
        ts = str(c.get("ts") or "").strip().lstrip("@")
        if not q or not a:
            continue
        out.append({
            "q": q, "a": a,
            "ts": ts if ts in real else "",
            "ts_sec": _sec(ts) if ts in real else 0,
            "ts_valid": ts in real,
            "lesson": note["title"],
            "path": path,
        })
    return {"ok": True, "cards": out, "lesson": note["title"], "path": path}


# --------------------------------------------------------------------------
# Study guide from a set of lessons
# --------------------------------------------------------------------------

GUIDE_SYSTEM = """You write a structured study guide from the provided lesson excerpts.

Return Markdown only. Structure:
# <guide title>
## What this covers
## Key ideas            (bulleted, each with a [n] source marker)
## How it connects      (2-3 sentences on the through-line)
## Check yourself       (4-6 questions, no answers)
## Sources              (one line per source: [n] lesson @ timestamp)

Rules:
- Use ONLY the numbered sources. Every claim in "Key ideas" needs a [n].
- Never invent a source number.
- No preamble, no closing remarks."""


def study_guide(
    paths: list[str],
    title: str = "Study guide",
    notes: list[dict[str, Any]] | None = None,
    use_llm: bool = True,
) -> dict[str, Any]:
    if not paths:
        return {"ok": False, "error": "Select at least one lesson."}

    notes_by_path = {note.get("path"): note for note in notes or []} if notes is not None else {}
    sources: list[Chunk] = []
    for p in paths[:12]:
        note = notes_by_path.get(p) if notes is not None else vault.read_note(p)
        if not note:
            continue
        chunks = _chunk_lesson(note, len(sources))
        # one representative chunk per lesson keeps the prompt inside budget
        if chunks:
            sources.append(chunks[0])

    if not sources:
        return {"ok": False, "error": "None of those lessons could be read."}

    blocks = []
    for idx, c in enumerate(sources, 1):
        where = f"{c.lesson} @ {hms(c.start_sec)}" if c.kind == "lesson" else f"note: {c.lesson}"
        blocks.append(f"[{idx}] ({where})\n{c.text.strip()[:1200]}")

    if use_llm:
        try:
            raw = _llm([
                {"role": "system", "content": GUIDE_SYSTEM},
                {"role": "user", "content": f"TITLE: {title}\n\nSOURCES\n\n" + "\n\n".join(blocks)},
            ], max_tokens=1400, temperature=0.2)
        except RuntimeError:
            raw = ""
    else:
        raw = ""
    if not raw:
        bullets = "\n".join(
            f"- **{c.lesson}**: {c.text.strip().splitlines()[0][:180]} [{i}]"
            for i, c in enumerate(sources, 1)
        )
        src_list = "\n".join(f"- [{i}] {c.lesson}" for i, c in enumerate(sources, 1))
        raw = (
            f"# {title}\n\n"
            f"## What this covers\nStructured summary across {len(sources)} selected vault items.\n\n"
            f"## Key ideas\n{bullets}\n\n"
            f"## Sources\n{src_list}"
        )

    clean, cites, dropped = validate(raw, sources)
    return {
        "ok": True,
        "markdown": clean,
        "citations": cites,
        "sources": [c.cite() for c in sources],
        "dropped": dropped,
        "title": title,
    }


def _parse_json_array(raw: str) -> list[Any]:
    raw = raw.strip()
    raw = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw, flags=re.S)
    start, end = raw.find("["), raw.rfind("]")
    if start == -1 or end == -1:
        return []
    try:
        val = json.loads(raw[start:end + 1])
        return val if isinstance(val, list) else []
    except json.JSONDecodeError:
        return []


def status(notes: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    if notes is None:
        chunks = build_index()
        lesson_count = len(vault.list_notes("lessons"))
        note_count = len(vault.list_notes("notes"))
    else:
        chunks, _, _ = _make_index(notes)
        lesson_count = sum(note.get("kind") == "lessons" for note in notes)
        note_count = sum(note.get("kind") == "notes" for note in notes)
    return {
        "configured": True,
        "model": LLM_MODEL if LLM_KEY else "local-extractive (offline)",
        "ai_configured": bool(LLM_KEY),
        "base": LLM_BASE if LLM_KEY else "local",
        "chunks": len(chunks),
        "lessons": lesson_count,
        "notes": note_count,
        "min_coverage": MIN_COVERAGE,
    }
