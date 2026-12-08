# Meridian modules

Three drop-in features for the existing Meridian app. Each is self-contained:
its own Python module, its own JS, its own CSS. Add one, or all three.

```
modules/
  vault/     Notes as real Markdown files, wikilinks, backlinks, daily note
  ask/       Ask-my-notes with citations, flashcards, study guides
  board/     Kanban + sortable table over the same lesson data
```

Nothing in `assets/js/screens/` is modified. The only edits to existing files
are additive: three `<link>` tags, two router entries, two nav entries, and
two dispatch lines in `server.py`.

---

## Read this first: what each module needs

| Module | Needs Python server | Needs API key | Works on static host |
|---|---|---|---|
| **vault** | for real `.md` on disk | no | yes — falls back to `localStorage` |
| **ask** | **yes** | **yes** | no — retrieval and model both need the server |
| **board** | no | no | yes — reads the existing `QUEUE` data |

The vault client detects which mode it is in at runtime by probing
`/api/vault/stats`. On Cloudflare/Vercel the probe fails and it switches to
browser storage automatically, so the deployed site keeps working. Notes
written in browser storage are exportable as real `.md` files via the Export
button, so nothing is trapped.

---

## 1. Vault — Notes as Markdown files

### What it does

- Every note is a `.md` file in `vault/notes/`. Frontmatter, plain text, no database.
- `[[Wikilinks]]` between notes and lessons. Clicking one navigates; if the
  target does not exist, it offers to create it.
- **Backlinks are computed by scanning, never stored** — so they cannot go stale.
- `@MM:SS` in a note renders as a clickable timestamp chip.
- A daily note at `vault/daily/YYYY-MM-DD.md` that auto-creates with a session-log
  skeleton. `appendDaily()` writes into its "What I got through" section.
- Export the whole vault as a `.zip` of real `.md` files.

### Files

```
modules/vault/vault.py            the store: parse, write, link, search
modules/vault/vault_api.py        HTTP routes
assets/js/modules/vault/markdown.js       renderer (safe, no HTML passthrough)
assets/js/modules/vault/vault-client.js   the only file that calls fetch
assets/js/modules/vault/notes-vault.js    the Notes screen
assets/css/modules/vault.css
```

### Wire it in

**a. `server.py`** — add the import block after `APP_ROOT` is defined:

```python
import sys as _sys
_MODS = APP_ROOT / "modules"
for _m in ("vault", "ask"):
    _p = str(_MODS / _m)
    if _p not in _sys.path:
        _sys.path.insert(0, _p)
import vault_api
import ask_api
```

Then, as the **first** lines of `do_GET` and `do_POST`:

```python
def do_GET(self):
    parsed = urllib.parse.urlparse(self.path)
    if vault_api.handle(self, parsed):   # <-- add
        return                            # <-- add
    if ask_api.handle(self, parsed):      # <-- add
        return                            # <-- add
    ...
```

**b. `index.html`** — after `screens.css`:

```html
<link rel="stylesheet" href="assets/css/modules/vault.css">
```

**c. `assets/js/router.js`** — replace the notes route:

```js
notes: { mod: () => import('./modules/vault/notes-vault.js'), crumb: ['Notes'], title: 'Notes' },
```

**d. Seed the vault once** (creates one `.md` per indexed lesson):

```bash
python3 -c "
import sys, json, re, pathlib
sys.path.insert(0,'modules/vault'); import vault
src = pathlib.Path('assets/js/videos.generated.js').read_text()
videos = json.loads(re.search(r'export const GENERATED_VIDEOS = (\[.*?\]);', src, re.S).group(1))
print('lessons:', vault.seed_lessons(videos))
"
```

### API

| Method | Route | Body / query |
|---|---|---|
| GET | `/api/vault/stats` | — |
| GET | `/api/vault/notes` | `?kind=notes\|lessons\|daily` |
| GET | `/api/vault/note` | `?path=notes/foo.md` → note + backlinks + outgoing |
| GET | `/api/vault/search` | `?q=cte` |
| GET | `/api/vault/daily` | `?date=YYYY-MM-DD` |
| GET | `/api/vault/export.zip` | — |
| POST | `/api/vault/note` | `{path?, title, body, tags[], lesson?, kind?}` |
| POST | `/api/vault/delete` | `{path}` |
| POST | `/api/vault/daily/append` | `{text, date?, section?}` |

### Notes on the design

- **Frontmatter is flat `key: value`**, not YAML. No dependency, and it round-trips
  through Obsidian without complaint.
- **`_safe_path()` refuses traversal.** Every path is resolved and checked against
  the vault root, so `../../etc/passwd` cannot be read or written.
- **Backlinks scan on every request.** With a few hundred notes this is
  milliseconds. If the vault grows past ~5k notes, cache on `mtime` — the
  signature function in `ask.py` shows the pattern.

---

## 2. Ask — answers with citations

### What it does

- Ask a question, get an answer where **every claim carries a lesson and a timestamp**.
- Answers only from your material. If nothing matches, it says so.
- Generate flashcards from a lesson transcript; every timestamp is validated
  against the real transcript before it is shown.
- Generate a structured study guide from a selected set of lessons.

### How the "never invent a citation" guarantee actually works

This is enforced in code, not by asking the model nicely:

1. **Retrieve** — BM25 over chunks built from `vault/lessons/*.md` and
   `vault/notes/*.md`. Each chunk carries a real `(lesson, start_sec, end_sec)`.
2. **Gate** — if the best chunk covers less than `MIN_COVERAGE` (default 0.5) of
   the question's content words, it refuses *before the model is called*.
   Coverage is used instead of a raw BM25 score because BM25 scores are not
   comparable across queries — a long question inflates every score.
3. **Generate** — the model sees only the retrieved chunks, numbered 1..N.
4. **Validate** — every `[n]` is checked against the prompt-local source list.
   Markers that do not resolve are stripped. **If no marker survives, the answer
   is withheld** and the UI says the model could not tie its answer to a source.
5. **Cite** — the response returns the exact chunk text and timestamp per marker.

The model can still be wrong about the content. It cannot manufacture a citation.

### Files

```
modules/ask/ask.py            retrieval, gate, generation, validation
modules/ask/ask_api.py        HTTP routes
modules/ask/ingest.py         SRT/VTT -> timestamped lesson notes
assets/js/modules/ask/ask-screen.js
assets/css/modules/ask.css
```

### Setup — the API key

**The key is read from the server process environment. It is never sent to the
browser, never returned by any route, and never written to a file in the repo.**

```bash
# .env  (git-ignored — see .env.example)
MERIDIAN_LLM_KEY=sk-...
MERIDIAN_LLM_MODEL=gpt-4o-mini
MERIDIAN_LLM_BASE=https://api.openai.com/v1
```

Load it before starting the server:

```bash
set -a && source .env && set +a && python3 server.py
```

Any OpenAI-compatible endpoint works — OpenAI, Azure OpenAI, OpenRouter,
Together, a local Ollama with the OpenAI shim. Only `MERIDIAN_LLM_BASE` and
`MERIDIAN_LLM_MODEL` change.

| Variable | Default | Meaning |
|---|---|---|
| `MERIDIAN_LLM_KEY` | *(none)* | Required for answers. Without it, retrieval still works and the UI says so. |
| `MERIDIAN_LLM_MODEL` | `gpt-4o-mini` | Any chat-completions model. |
| `MERIDIAN_LLM_BASE` | `https://api.openai.com/v1` | OpenAI-compatible base URL. |
| `MERIDIAN_MIN_COVERAGE` | `0.5` | Raise to refuse more often, lower to answer more loosely. |
| `MERIDIAN_TOP_K` | `6` | Chunks retrieved per question. |

**Never** put the key in `assets/js/`, in `index.html`, or in a `VITE_`/`NEXT_PUBLIC_`
variable. Anything in the frontend bundle is public.

### Transcripts — the agent can only cite what exists

Citations point at a lesson and a second, so lessons need timestamped
transcripts. `ingest.py` converts SRT/VTT into the format the chunker reads:

```bash
# one file
python3 modules/ask/ingest.py --lesson "Excel-Full for DataAnalyst" --srt subs.srt

# a folder, each file named after its lesson
python3 modules/ask/ingest.py --dir transcripts/

# what does the index see?
python3 modules/ask/ingest.py --status
```

The format it writes is just:

```
@00:00 opening line of the segment
@02:14 next segment
```

You can type that by hand. A lesson with no transcript produces **no chunks** —
it is not citable, and the UI says so rather than pretending.

### API

| Method | Route | Body |
|---|---|---|
| GET | `/api/ask/status` | — (configured, model, chunk count) |
| POST | `/api/ask/query` | `{question, k?}` |
| POST | `/api/ask/flashcards` | `{path, count?}` |
| POST | `/api/ask/guide` | `{paths[], title?}` |

### Cost

Roughly 1.5k input tokens and 300 output per question with `TOP_K=6` and
`gpt-4o-mini` — a fraction of a cent. Retrieval is local and free, so a
question that gets refused costs nothing.

---

## 3. Board — kanban and table over lessons

### What it does

- Four columns: **Not started / In progress / Done / Needs revision**.
- Drag a card, or focus it and press `←`/`→`. Both write the same `st` field
  the Study Queue and Roadmaps already read, through `saveVideoProgress()`.
- Table view with sortable columns, and CSV export.
- "Needs revision" is derived, not invented: a lesson lands there when it is
  done **and** a revision card sourced from it is overdue.

### Files

```
assets/js/modules/board/board.js
assets/css/modules/board.css
```

### Wire it in

**a. `index.html`:**

```html
<link rel="stylesheet" href="assets/css/modules/board.css">
```

**b. `assets/js/router.js`:**

```js
board: { mod: () => import('./modules/board/board.js'), crumb: ['Board'], title: 'Board' },
```

**c. `assets/js/data.js`** — add to the nav array, after `roadmaps`:

```js
{ id: 'board', label: 'Board', icon: 'layers' },
```

### Why it is a lens, not a copy

The board reads `QUEUE` from `data.js` and writes through `saveVideoProgress()`.
There is no second source of truth. Move a card to Done and the Study Queue,
Roadmaps and Analytics all agree on the next render, because they read the same
field.

---

## Verification

Run against the real app with 353 lessons seeded:

| Check | Result |
|---|---|
| Notes: open, edit, `Ctrl+S` | saved to `vault/notes/*.md` on disk |
| Notes: backlinks | resolved from a live scan |
| Notes: export | 359 files, 184 KB zip |
| Daily note append | written under "What I got through" |
| Ask: relevance gate | 8/8 — 5 in-scope answered, 3 off-topic refused |
| Ask: citation validator | invalid markers stripped, valid ones kept |
| Board: keyboard move | 353 → 352/1 across columns |
| Board: table sort | 353 rows, sorts by length |
| Console errors | none on all three routes |

**Not verified:** a live model call (no key in this environment — the gate,
retrieval and validator were tested directly), and the Cloudflare deployment
(the vault falls back to `localStorage` there, which was tested in the browser
but not on the live host).

---

## Rollout order

1. **Vault** — no key, no risk, and it is the foundation the other two read from.
2. **Board** — pure frontend, reads existing data, no server change.
3. **Ask** — last, because it needs transcripts ingested before it is useful.

Each step is independently revertible: remove the router line and the feature
is gone, with no data migration to undo.
