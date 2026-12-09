import { getSupabaseClient, getVerifiedUser } from '../../auth.js';

const TABLE = 'user_vault_notes';
const VALID_KINDS = new Set(['notes', 'lessons', 'daily']);

async function ownerId() {
  const { user, verified } = await getVerifiedUser();
  if (!user || !verified) throw new Error('A verified account is required to open the private notes vault.');
  return user.id;
}

function slugify(text) {
  return String(text).toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/[\s_-]+/g, '-').slice(0, 80) || 'untitled';
}

function excerptOf(body) {
  for (const raw of String(body || '').split('\n')) {
    const line = raw.trim();
    if (!line || /^(#|>|---|\||```)/.test(line)) continue;
    return line.replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g, '$1').replace(/[*_`]/g, '').slice(0, 150);
  }
  return '';
}

function mapRow(row) {
  return {
    path: row.path,
    slug: row.path.split('/').pop().replace(/\.md$/, ''),
    title: row.title,
    body: row.body || '',
    tags: row.tags || [],
    lesson: row.lesson || '',
    kind: row.kind,
    created: row.created_at,
    updated: row.updated_at,
    mtime: Date.parse(row.updated_at) || 0,
    excerpt: excerptOf(row.body),
    words: (row.body || '').split(/\s+/).filter(Boolean).length,
  };
}

function assertPath(path, kind) {
  if (!VALID_KINDS.has(kind)) throw new Error(`Unknown vault note kind: ${kind}`);
  const escapedKind = kind.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  if (!new RegExp(`^${escapedKind}/[\\w.-]+\\.md$`).test(path) || path.includes('..')) {
    throw new Error('Note path must be a markdown file inside its account-owned vault folder.');
  }
}

async function allRows() {
  const userId = await ownerId();
  const { data, error } = await getSupabaseClient().from(TABLE)
    .select('user_id, path, title, body, tags, lesson, kind, created_at, updated_at')
    .eq('user_id', userId)
    .order('updated_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(mapRow);
}

export async function detectMode() {
  await ownerId();
  return 'cloud';
}

export function currentMode() {
  return 'cloud';
}

export async function listNotes(kind = 'notes') {
  if (!VALID_KINDS.has(kind)) throw new Error(`Unknown vault note kind: ${kind}`);
  return (await allRows()).filter((note) => note.kind === kind);
}

export async function exportAllVaultNotes(expectedUserId) {
  const userId = await ownerId();
  if (userId !== expectedUserId) throw new Error('The signed-in account changed before the Vault export started.');

  const pageSize = 500;
  const notes = [];
  for (let from = 0; ; from += pageSize) {
    const { data, error } = await getSupabaseClient().from(TABLE)
      .select('user_id, path, title, body, tags, lesson, kind, created_at, updated_at')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false })
      .range(from, from + pageSize - 1);
    if (error) throw error;
    notes.push(...(data || []).map(mapRow));
    if (!data || data.length < pageSize) break;
  }

  if (await ownerId() !== userId) throw new Error('The signed-in account changed during the Vault export.');
  return notes;
}

function linksIn(text) {
  return [...String(text || '').matchAll(/\[\[([^\]|#]+)/g)]
    .map((match) => match[1].trim())
    .filter(Boolean);
}

export async function readNote(path) {
  const userId = await ownerId();
  const { data, error } = await getSupabaseClient().from(TABLE)
    .select('user_id, path, title, body, tags, lesson, kind, created_at, updated_at')
    .eq('user_id', userId)
    .eq('path', path)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  const note = mapRow(data);
  const rows = await allRows();
  const titleKey = note.title.toLowerCase();
  const slugKey = note.slug.toLowerCase();
  const backlinks = rows.filter((other) =>
    other.path !== note.path
    && ['notes', 'lessons'].includes(other.kind)
    && linksIn(other.body).some((link) =>
      link.toLowerCase() === titleKey || link.toLowerCase() === slugKey || slugify(link) === slugKey
    )
  ).map(({ path: notePath, title, excerpt, kind }) => ({
    path: notePath, title, excerpt, kind,
  }));
  const outgoing = linksIn(note.body).map((target) => {
    const match = rows.find((other) => ['notes', 'lessons'].includes(other.kind)
      && (other.title.toLowerCase() === target.toLowerCase() || other.slug === slugify(target)));
    return { target, path: match?.path || null, exists: !!match };
  });
  return { note, backlinks, outgoing };
}

export async function searchNotes(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  return (await allRows())
    .filter((note) => `${note.title} ${(note.tags || []).join(' ')} ${note.body}`.toLowerCase().includes(q))
    .slice(0, 40);
}

export async function vaultStats() {
  const notes = await allRows();
  return {
    root: 'private Supabase workspace',
    notes: notes.filter((note) => note.kind === 'notes').length,
    lessons: notes.filter((note) => note.kind === 'lessons').length,
    daily: notes.filter((note) => note.kind === 'daily').length,
    links: notes.reduce((sum, note) => sum + linksIn(note.body).length, 0),
    words: notes.filter((note) => note.kind === 'notes')
      .reduce((sum, note) => sum + note.words, 0),
  };
}

export async function saveNote({ path = null, title, body, tags = [], lesson = '', kind = 'notes' }) {
  const userId = await ownerId();
  if (!VALID_KINDS.has(kind)) throw new Error(`Unknown vault note kind: ${kind}`);
  const safeTitle = String(title || '').trim();
  if (!safeTitle) throw new Error('A note title is required.');

  const notes = await allRows();
  let notePath = path;
  if (notePath) {
    assertPath(notePath, kind);
  } else {
    const base = `${kind}/${slugify(safeTitle)}.md`;
    notePath = base;
    let suffix = 2;
    const paths = new Set(notes.map((note) => note.path));
    while (paths.has(notePath)) notePath = `${kind}/${slugify(safeTitle)}-${suffix++}.md`;
  }
  const previous = notes.find((note) => note.path === notePath);
  if (previous && previous.kind !== kind) throw new Error('A note cannot be moved between vault folders by overwriting its path.');
  const now = new Date().toISOString();
  const row = {
    user_id: userId,
    path: notePath,
    title: safeTitle,
    body: String(body || ''),
    tags: Array.isArray(tags) ? tags.map(String) : [],
    lesson: String(lesson || ''),
    kind,
    created_at: previous?.created || now,
    updated_at: now,
  };
  const { data, error } = await getSupabaseClient().from(TABLE)
    .upsert(row, { onConflict: 'user_id,path' })
    .select('user_id, path, title, body, tags, lesson, kind, created_at, updated_at')
    .single();
  if (error) throw error;
  return mapRow(data);
}

export async function deleteNote(path) {
  const userId = await ownerId();
  const { data, error } = await getSupabaseClient().from(TABLE)
    .delete()
    .eq('user_id', userId)
    .eq('path', path)
    .select('path')
    .maybeSingle();
  if (error) throw error;
  return !!data;
}

export async function ensureDaily(date = null) {
  const day = date || new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || Number.isNaN(Date.parse(`${day}T00:00:00Z`))) {
    throw new Error('Daily note date must be a valid YYYY-MM-DD date.');
  }
  const path = `daily/${day}.md`;
  const existing = await readNote(path);
  if (existing) return existing.note;
  const pretty = new Date(`${day}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
  });
  return saveNote({
    path,
    title: pretty,
    tags: ['daily'],
    kind: 'daily',
    body: `# ${pretty}\n\n## Sessions\n\n## What I got through\n\n## Open questions\n\n`,
  });
}

export async function appendDaily(text, { date = null, section = 'What I got through' } = {}) {
  const note = await ensureDaily(date);
  const stamp = new Date().toTimeString().slice(0, 5);
  const entry = `- **${stamp}** — ${String(text || '').trim()}`;
  const heading = `## ${section}`;
  let body = note.body || '';
  if (body.includes(heading)) {
    const start = body.indexOf(heading) + heading.length;
    const next = body.indexOf('\n## ', start);
    const at = next === -1 ? body.length : next + 1;
    body = body.slice(0, at).replace(/\s*$/, '\n') + entry + '\n' + body.slice(at);
  } else {
    body = body.replace(/\s*$/, '') + `\n\n${heading}\n\n${entry}\n`;
  }
  return saveNote({ path: note.path, title: note.title, body, tags: note.tags, kind: 'daily' });
}

export async function exportVaultZip() {
  const notes = await allRows();
  const files = notes.map((note) => [note.path, toMarkdown(note)]);
  const blob = await zipStore(files);
  triggerDownload(blob, 'meridian-vault.zip');
}

function toMarkdown(note) {
  const frontmatter = ['---', `title: ${note.title}`];
  if (note.tags?.length) frontmatter.push(`tags: ${note.tags.join(', ')}`);
  if (note.lesson) frontmatter.push(`lesson: ${note.lesson}`);
  if (note.created) frontmatter.push(`created: ${note.created}`);
  if (note.updated) frontmatter.push(`updated: ${note.updated}`);
  frontmatter.push('---', '');
  return `${frontmatter.join('\n')}\n${note.body || ''}`;
}

async function zipStore(files) {
  const encoder = new TextEncoder();
  const chunks = [];
  const central = [];
  let offset = 0;
  const crcTable = (() => {
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let value = i;
      for (let j = 0; j < 8; j++) value = value & 1 ? 0xEDB88320 ^ (value >>> 1) : value >>> 1;
      table[i] = value >>> 0;
    }
    return table;
  })();
  const crc32 = (bytes) => {
    let value = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) value = crcTable[(value ^ bytes[i]) & 0xFF] ^ (value >>> 8);
    return (value ^ 0xFFFFFFFF) >>> 0;
  };

  for (const [name, text] of files) {
    const nameBytes = encoder.encode(name);
    const data = encoder.encode(text);
    const crc = crc32(data);
    const local = new Uint8Array(30 + nameBytes.length);
    const localView = new DataView(local.buffer);
    localView.setUint32(0, 0x04034b50, true);
    localView.setUint16(4, 20, true);
    localView.setUint32(14, crc, true);
    localView.setUint32(18, data.length, true);
    localView.setUint32(22, data.length, true);
    localView.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    chunks.push(local, data);

    const directory = new Uint8Array(46 + nameBytes.length);
    const directoryView = new DataView(directory.buffer);
    directoryView.setUint32(0, 0x02014b50, true);
    directoryView.setUint16(4, 20, true);
    directoryView.setUint16(6, 20, true);
    directoryView.setUint32(16, crc, true);
    directoryView.setUint32(20, data.length, true);
    directoryView.setUint32(24, data.length, true);
    directoryView.setUint16(28, nameBytes.length, true);
    directoryView.setUint32(42, offset, true);
    directory.set(nameBytes, 46);
    central.push(directory);
    offset += local.length + data.length;
  }

  const centralSize = central.reduce((sum, chunk) => sum + chunk.length, 0);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, files.length, true);
  endView.setUint16(10, files.length, true);
  endView.setUint32(12, centralSize, true);
  endView.setUint32(16, offset, true);
  return new Blob([...chunks, ...central, end], { type: 'application/zip' });
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function downloadCSV(rows, filename) {
  const escapeValue = (value) => {
    const text = String(value ?? '');
    return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  triggerDownload(new Blob([rows.map((row) => row.map(escapeValue).join(',')).join('\n')], {
    type: 'text/csv;charset=utf-8',
  }), filename);
}
