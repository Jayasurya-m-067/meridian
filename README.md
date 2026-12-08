# Study Monitor — "Editorial Instrument" redesign

Complete, runnable source for all 11 redesigned screens. Vanilla ES modules, no build step, no dependencies.

## Run it

```bash
cd study-monitor-redesign_v2
python3 -m http.server 8099
# open http://localhost:8099
```

ES modules need a server (not `file://`). Any static host works.

## What's here

```
index.html                  app shell — rail + topbar + #view mount
assets/css/
  tokens.css                Layer 1 primitives + Layer 2 semantic tokens (light/dark)
  base.css                  reset, type roles, app frame, reduced-motion
  chrome.css                sidebar + topbar
  components.css            ledger, rows, table, chips, pills, buttons, empty, toast, dialog
  screens.css               per-screen layout, all 11 screens
assets/js/
  app.js                    boot
  router.js                 hash router, 11 routes, lazy imports
  chrome.js                 rail, topbar, theme, toast, dialog
  ui.js                     html`` template, icons, formatters, ledger/pagehead/empty/btn
  data.js                   ALL values — the only file to swap for a real API
  screens/
    overview.js  queue.js  roadmaps.js  planner.js  focus.js
    notes.js  revision.js  calendar.js  analytics.js  reports.js  settings.js
```

## The design system in one screen

**Signature element — the Ledger strip.** Every screen opens with one hairline-bounded row of inline stats: no boxes, no fills, vertical rules between cells, one hero figure in serif at 40px. It replaces the 4–6 card grid that the old design used on five screens. `ledger(cells, {hero:true})` in `ui.js`.

**Three text tiers, all measured.** Verified against `--paper`:

| token | light | ratio | dark | ratio |
|---|---|---|---|---|
| `--ink` | `#17181A` | 15.9:1 | `#F2F0E9` | 16.4:1 |
| `--ink-2` | `#4A4B4E` | 7.9:1 | `#C3C1B8` | 10.6:1 |
| `--muted` | `#5C5D5F` | 6.0:1 | `#9A988F` | 6.1:1 |
| `--faint` | `#6B6A64` | 4.9:1 | `#8E8C84` | 4.7:1 |

`--faint` is the AA floor — it is the lightest text allowed anywhere. Do not add a fifth tier.

**One accent.** Ember `#C2410C` (dark: `#E8622A`) for action and focus only. Sage `#4A6B52` for progress and completion, never for a button. Amber/red/slate are status only. If a colour is doing decoration, it is a bug.

**Type roles.** Instrument Serif for page titles and hero numerals (the product's voice). Inter 11.5–13.5px for UI. JetBrains Mono with `tabular-nums` for every duration, percentage and date — this is what makes columns align.

## Porting to React

The structure maps 1:1. Nothing here is framework-specific.

1. **Tokens → CSS custom properties.** `tokens.css` drops in unchanged. If you use Tailwind, map the semantic layer into `theme.extend.colors` (`paper`, `surface`, `ink`, `ink2`, `muted`, `faint`, `hair`, `accent`, `pos`, `warn`, `neg`, `info`) and keep the `[data-theme="dark"]` block as a CSS layer. Do not flatten the two layers into one — the primitives are what let you retheme without touching a component.

2. **`ui.js` → components.** Each helper is one component:
   - `ledger(cells)` → `<Ledger cells={...} hero />`
   - `pagehead(t, sub, actions)` → `<PageHead>`
   - `sechead(t, note, right)` → `<SectionHead>`
   - `empty(glyph, t, body, actions)` → `<EmptyState>`
   - `btn(label, opts)` → `<Button variant="primary|ghost|quiet" size="sm">`
   - `pill(status)` → `<StatusPill status="progress" />`
   - `icon(name, size)` → `<Icon name="timer" />` (the path data in `ui.js` is the whole set — 30 icons, 16px grid, 1.6 stroke)

3. **`data.js` → your API layer.** Every screen imports its slice from here and nothing else. Replace the exports with hooks (`useOverview()`, `useQueue()`) and the screens need no other change. The shapes already mirror the payloads the screenshots imply.

4. **`router.js` → your router.** The route table is `{ id, crumb, title, module }`. Swap the dynamic `import()` for your route components; `setActive(id)` and `renderTopbar(crumb)` are the only side effects.

5. **Screen modules → page components.** Each `screens/*.js` exports a single `render(root)`. In React that becomes the component body; the `on(root, ...)` delegated handlers become `onClick` props. The local `state` objects become `useState`.

**Order to port:** tokens → `ui.js` components → chrome → overview (proves the ledger) → queue (proves the table) → the rest.

## Quality gate — what was checked

Run against the live build, 11 routes × 2 themes = 22 combinations:

- **Contrast: 0 failures.** Every text node measured against its computed background, AA thresholds (4.5:1 normal, 3:1 large). Script: `qc/audit.py`.
- **Overflow: 0.** No horizontal scroll at 1440px in either theme.
- **JS errors: 0.** No console errors or uncaught exceptions on any route.
- **Chart alignment: exact.** Bar centres and axis labels match to 0.0px; the heatmap grid (1074px) fits its container (1096px) with no clipping.
- **Heatmap ramp: all 5 levels render** and are 1.2–1.9:1 apart, so the grid reads as data rather than texture.
- **Reduced motion** honoured via `prefers-reduced-motion`.
- **Keyboard:** visible focus rings on every interactive element, skip link, `aria-current` on nav, `role="switch"`/`aria-checked` on toggles, `aria-pressed` on chips, `role="progressbar"` with values on every bar.

**Not checked:** real device rendering (only headless Chromium at 1440px and 390px), and screen-reader output. The 390px breakpoint was verified for overflow only, not visually.

## Known gaps

- `data.js` is demo data. The heatmap's older weeks are seeded heavier than the real logs so the full ramp is visible — swap for real daily totals.
- The folder picker in Settings and the VLC handoff in Queue are stubs that toast; they need the native bridge.
- Notes search is client-side over the 5 demo notes.
