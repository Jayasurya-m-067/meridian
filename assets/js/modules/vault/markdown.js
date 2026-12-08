/* ============================================================
   markdown.js — a small, safe Markdown renderer.

   Scope is deliberate: headings, lists, tables, code, quotes,
   emphasis, links, plus the two Meridian extensions —
   [[wikilinks]] and @MM:SS timestamps.

   Everything is escaped first, then a fixed set of patterns is
   applied. No HTML passthrough, so a note can never inject markup.
   ============================================================ */

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

/** @MM:SS or @H:MM:SS -> seconds */
export function tsToSec(ts) {
  const parts = String(ts).replace(/^@/, '').split(':').map(Number);
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  return 0;
}

/** Inline pass: emphasis, code, links, wikilinks, timestamps. */
function inline(text) {
  let s = esc(text);

  // `code` first so its contents are not re-processed
  const codes = [];
  s = s.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return `\u0000CODE${codes.length - 1}\u0000`;
  });

  // [[Target]] and [[Target|Label]]
  s = s.replace(/\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|([^\]]+))?\]\]/g, (_, target, label) => {
    const t = target.trim();
    return `<a class="md-wikilink" href="#/notes" data-wikilink="${esc(t)}">${esc(label || t)}</a>`;
  });

  // @MM:SS timestamps -> seekable chips
  s = s.replace(/@(\d{1,2}:\d{2}(?::\d{2})?)/g, (_, ts) =>
    `<button type="button" class="md-ts" data-ts="${tsToSec(ts)}">@${ts}</button>`);

  // [label](url) — external only, always rel-safe
  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
    (_, label, url) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`);

  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
  s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

  s = s.replace(/\u0000CODE(\d+)\u0000/g, (_, i) => `<code>${codes[Number(i)]}</code>`);
  return s;
}

/**
 * Render a Markdown document to HTML.
 * @param {string} src
 * @param {{onWikilink?:string}} [opts]
 */
export function renderMarkdown(src) {
  const lines = String(src || '').replace(/\r\n/g, '\n').split('\n');
  const out = [];
  let i = 0;

  const flushParagraph = (buf) => {
    if (!buf.length) return;
    out.push(`<p>${inline(buf.join(' '))}</p>`);
    buf.length = 0;
  };
  const para = [];

  while (i < lines.length) {
    const line = lines[i];

    // fenced code
    if (/^```/.test(line)) {
      flushParagraph(para);
      const lang = line.slice(3).trim();
      const buf = [];
      i++;
      while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
      i++;
      out.push(
        `<pre class="md-pre"${lang ? ` data-lang="${esc(lang)}"` : ''}><code>${esc(buf.join('\n'))}</code></pre>`
      );
      continue;
    }

    // blank
    if (!line.trim()) { flushParagraph(para); i++; continue; }

    // heading
    const h = line.match(/^(#{1,6})\s+(.*)$/);
    if (h) {
      flushParagraph(para);
      const lvl = h[1].length;
      out.push(`<h${lvl} class="md-h${lvl}">${inline(h[2])}</h${lvl}>`);
      i++;
      continue;
    }

    // horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) {
      flushParagraph(para);
      out.push('<hr class="md-hr">');
      i++;
      continue;
    }

    // blockquote / callout
    if (/^>\s?/.test(line)) {
      flushParagraph(para);
      const buf = [];
      while (i < lines.length && /^>\s?/.test(lines[i])) {
        buf.push(lines[i].replace(/^>\s?/, ''));
        i++;
      }
      const first = buf[0] || '';
      const callout = first.match(/^\[!(\w+)\]\s*(.*)$/);
      if (callout) {
        const kind = callout[1].toLowerCase();
        const rest = [callout[2], ...buf.slice(1)].filter(Boolean).join(' ');
        out.push(`<div class="md-callout md-callout-${esc(kind)}">${inline(rest)}</div>`);
      } else {
        out.push(`<blockquote class="md-quote">${inline(buf.join(' '))}</blockquote>`);
      }
      continue;
    }

    // table
    if (/^\|/.test(line) && /^\|[\s:|-]+\|?\s*$/.test(lines[i + 1] || '')) {
      flushParagraph(para);
      const cells = (row) => row.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(line);
      i += 2;
      const body = [];
      while (i < lines.length && /^\|/.test(lines[i])) body.push(cells(lines[i++]));
      out.push(
        '<div class="md-tablewrap"><table class="md-table"><thead><tr>' +
        head.map((c) => `<th>${inline(c)}</th>`).join('') +
        '</tr></thead><tbody>' +
        body.map((r) => '<tr>' + r.map((c) => `<td>${inline(c)}</td>`).join('') + '</tr>').join('') +
        '</tbody></table></div>'
      );
      continue;
    }

    // task list
    if (/^\s*[-*]\s+\[[ xX]\]\s+/.test(line)) {
      flushParagraph(para);
      const items = [];
      while (i < lines.length && /^\s*[-*]\s+\[[ xX]\]\s+/.test(lines[i])) {
        const m = lines[i].match(/^\s*[-*]\s+\[([ xX])\]\s+(.*)$/);
        items.push(
          `<li class="md-task${m[1].toLowerCase() === 'x' ? ' done' : ''}">` +
          `<span class="md-box" aria-hidden="true">${m[1].toLowerCase() === 'x' ? '✓' : ''}</span>` +
          `<span>${inline(m[2])}</span></li>`
        );
        i++;
      }
      out.push(`<ul class="md-tasks">${items.join('')}</ul>`);
      continue;
    }

    // ordered list
    if (/^\s*\d+[.)]\s+/.test(line)) {
      flushParagraph(para);
      const items = [];
      while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^\s*\d+[.)]\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ol class="md-ol">${items.join('')}</ol>`);
      continue;
    }

    // unordered list
    if (/^\s*[-*+]\s+/.test(line)) {
      flushParagraph(para);
      const items = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i])) {
        items.push(`<li>${inline(lines[i].replace(/^\s*[-*+]\s+/, ''))}</li>`);
        i++;
      }
      out.push(`<ul class="md-ul">${items.join('')}</ul>`);
      continue;
    }

    para.push(line.trim());
    i++;
  }
  flushParagraph(para);
  return out.join('\n');
}

/** Plain text for search previews and citation snippets. */
export function stripMarkdown(src) {
  return String(src || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^---[\s\S]*?---/, ' ')
    .replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[#>*_`~|-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
