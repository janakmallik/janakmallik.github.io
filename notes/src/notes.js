/* ---------- NOTES PAGE ---------- */
const NOTES = window.NotesShared;
let allNotes = [];
let config = null;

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
    .map((n) => NOTES.renderEntry(n, { showFeatured: true, hrefBase: '' }))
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
      <h1>${NOTES.escapeHtml(note.title)}</h1>
      <p class="note-entry-meta">${NOTES.escapeHtml(NOTES.formatDate(note.date))}</p>
      <p class="muted">This note's content could not be loaded. Try refreshing the page.</p>
    `;
    console.warn('Missing body for note:', note.slug);
    return;
  }

  const html = marked.parse(note.body);
  const authorLine = note.author
    ? `By ${NOTES.escapeHtml(note.author)} · `
    : '';
  article.innerHTML = `
    <h1>${NOTES.escapeHtml(note.title)}</h1>
    <p class="note-entry-meta">${authorLine}${NOTES.escapeHtml(NOTES.formatDate(note.date))}</p>
    <div>${html}</div>
  `;

  window.scrollTo({ top: 0, behavior: 'instant' });
  document.title = `${note.title} — Janak Mallik`;
}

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

/* ---------- THEME TOGGLE ---------- */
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
  window.addEventListener('pageshow', function (e) {
    if (e.persisted) {
      const t = localStorage.getItem('theme');
      if (t) root.dataset.theme = t;
      syncIcon();
    }
  });
})();

/* ---------- BOOT ---------- */
(async function init() {
  const listEl = document.getElementById('notes-list');
  if (listEl) listEl.innerHTML = '<p class="notes-loading">Loading notes…</p>';

  try {
    const res = await fetch('../data/notes.json');
    config = await res.json();
    allNotes = await NOTES.loadAllNotes();
    route();
  } catch (err) {
    console.error('Could not load notes:', err);
    if (listEl) {
      listEl.innerHTML = '<p class="notes-empty">Could not load notes. Try refreshing.</p>';
    }
  }
})();

/* ---------- BACK TO TOP ---------- */
(function () {
  const btn = document.getElementById('back-to-top');
  if (!btn) return;
  const toggle = () => {
    btn.hidden = window.scrollY < 400;
  };
  window.addEventListener('scroll', toggle, { passive: true });
  toggle();
  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();