/* ---------- CONFIG ---------- */
const RAW_BASE = 'https://raw.githubusercontent.com';
const CACHE_KEY = 'notes-full-cache-v1';
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

let allNotes = [];
let config = null;

/* ---------- HELPERS ---------- */
function escapeHtml(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function slugFromPath(path) {
  return path.split('/').pop().replace(/\.md$/, '');
}

function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-GB', {
    year: 'numeric', month: 'short', day: 'numeric'
  });
}

function parseFrontmatter(raw) {
  const meta = { title: '', date: '', summary: '' };
  let body = raw;

  const match = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
  if (match) {
    const yaml = match[1];
    body = match[2];
    yaml.split(/\r?\n/).forEach((line) => {
      const m = line.match(/^(\w+):\s*"?([^"]*)"?\s*$/);
      if (m) meta[m[1]] = m[2];
    });
  }
  return { meta, body };
}

/* ---------- FETCH + CACHE ---------- */
function getCache() {
  try {
    const c = JSON.parse(localStorage.getItem(CACHE_KEY) || 'null');
    if (c && Date.now() - c.time < CACHE_TTL) return c.notes;
  } catch (e) {}
  return null;
}

function setCache(notes) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({ time: Date.now(), notes }));
  } catch (e) {}
}

async function fetchNote(source, path) {
  const url = `${RAW_BASE}/${source.repo}/${source.branch}/${path}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Failed to fetch ${path}: ${res.status}`);
  const raw = await res.text();
  const { meta, body } = parseFrontmatter(raw);
  return {
    slug: slugFromPath(path),
    path,
    repo: source.repo,
    title: meta.title || slugFromPath(path),
    date: meta.date || '',
    summary: meta.summary || '',
    body
  };
}

async function loadAllNotes() {
  const cached = getCache();
  if (cached) {
    allNotes = cached;
    return;
  }

  const res = await fetch('../notes.json');
  config = await res.json();

  const tasks = [];
  config.sources.forEach((source) => {
    source.files.forEach((path) => {
      tasks.push(fetchNote(source, path));
    });
  });

  allNotes = await Promise.all(tasks);

  // sort by date desc
  allNotes.sort((a, b) => (b.date || '').localeCompare(a.date || ''));

  // mark highlighted
  const highlighted = new Set(config.highlighted || []);
  allNotes.forEach((n) => { n.pinned = highlighted.has(n.slug); });

  setCache(allNotes);
}

/* ---------- LIST VIEW ---------- */
function renderList() {
  const listEl = document.getElementById('notes-list');
  if (!listEl) return;

  if (allNotes.length === 0) {
    listEl.innerHTML = '<p class="notes-empty">No notes yet.</p>';
    return;
  }

  const perPage = config?.perPage || 10;
  const params = new URLSearchParams(location.search);
  const page = Math.max(1, parseInt(params.get('page') || '1', 10));
  const totalPages = Math.ceil(allNotes.length / perPage);
  const start = (page - 1) * perPage;
  const slice = allNotes.slice(start, start + perPage);

  listEl.innerHTML = slice
    .map((n) => `
      <div class="note-entry">
        <h2 class="note-entry-title">
          <a href="#${escapeHtml(n.slug)}">${escapeHtml(n.title)}</a>
          ${n.pinned ? '<span class="note-entry-featured">Featured</span>' : ''}
        </h2>
        <p class="note-entry-meta">${escapeHtml(formatDate(n.date))}</p>
        ${n.summary ? `<p class="note-entry-summary">${escapeHtml(n.summary)}</p>` : ''}
        <div class="note-entry-footer">
          <a href="#${escapeHtml(n.slug)}">read full ↗</a>
        </div>
      </div>
    `)
    .join('');

  const pagEl = document.getElementById('notes-pagination');
  if (pagEl && totalPages > 1) {
    let html = '';
    if (page > 1) html += `<a href="?page=${page - 1}">← Prev</a>`;
    for (let i = 1; i <= totalPages; i++) {
      html += `<a href="?page=${i}"${i === page ? ' class="active"' : ''}>${i}</a>`;
    }
    if (page < totalPages) html += `<a href="?page=${page + 1}">Next →</a>`;
    pagEl.innerHTML = html;
    pagEl.hidden = false;
  } else if (pagEl) {
    pagEl.hidden = true;
  }
}

/* ---------- READER VIEW ---------- */
function renderReader(slug) {
  const listView = document.getElementById('notes-list-view');
  const readerView = document.getElementById('notes-reader-view');
  const article = document.getElementById('notes-article');

  const note = allNotes.find((n) => n.slug === slug);
  if (!note) {
    listView.hidden = false;
    readerView.hidden = true;
    return;
  }

  listView.hidden = true;
  readerView.hidden = false;

  if (typeof note.body !== 'string' || note.body.length === 0) {
    article.innerHTML = `
      <h1>${escapeHtml(note.title)}</h1>
      <p class="note-entry-meta">${escapeHtml(formatDate(note.date))}</p>
      <p class="muted">This note's content could not be loaded. Try refreshing the page.</p>
    `;
    console.warn('Missing body for note:', note.slug);
    return;
  }

  const html = marked.parse(note.body);
  article.innerHTML = `
    <h1>${escapeHtml(note.title)}</h1>
    <p class="note-entry-meta">${escapeHtml(formatDate(note.date))}</p>
    <div>${html}</div>
  `;

  window.scrollTo({ top: 0, behavior: 'instant' });
  document.title = `${note.title} — Janak Mallik`;
}

/* ---------- ROUTER ---------- */
function route() {
  const hash = location.hash.replace(/^#/, '');
  if (hash) {
    renderReader(hash);
  } else {
    document.getElementById('notes-list-view').hidden = false;
    document.getElementById('notes-reader-view').hidden = true;
    document.title = 'Notes — Janak Mallik';
    renderList();
  }
}

window.addEventListener('hashchange', route);

/* ---------- BOOT ---------- */
(async function init() {
  const listEl = document.getElementById('notes-list');
  if (listEl) listEl.innerHTML = '<p class="notes-loading">Loading notes…</p>';

  try {
    await loadAllNotes();
    route();
  } catch (err) {
    console.error('Could not load notes:', err);
    if (listEl) {
      listEl.innerHTML = '<p class="notes-empty">Could not load notes. Try refreshing.</p>';
    }
  }
})();

/* ---------- THEME TOGGLE (notes page only) ---------- */
(function () {
  const btn = document.getElementById('theme-toggle');
  if (!btn) return;
  const root = document.documentElement;

  function syncIcon() {
    btn.textContent = root.dataset.theme === 'dark' ? '☀' : '⏾';
  }
  syncIcon();

  btn.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    localStorage.setItem('theme', root.dataset.theme);
    syncIcon();
  });
})();