/* ---------- NOTES — SHARED ---------- */
(function (global) {
  const RAW_BASE = 'https://raw.githubusercontent.com';
  const CACHE_KEY = 'notes-full-cache';
  const CACHE_TTL = 19 * 60 * 1000;

  function escapeHtml(s = '') {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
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
    const meta = { title: '', date: '', summary: '', author: '', state: '' };
    let body = raw;
    const match = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/);
    if (match) {
      body = match[2];
      match[1].split(/\r?\n/).forEach((line) => {
        const m = line.match(/^(\w+):\s*"?([^"]*)"?\s*$/);
        if (m) meta[m[1]] = m[2];
      });
    }
    return { meta, body };
  }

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

  function buildUrl(source, path) {
    const isLocal = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    const isThisRepo = source.repo === 'janakmallik/janakmallik.github.io';
    if (isLocal && isThisRepo) {
      return `../${path}`;
    }
    return `${RAW_BASE}/${source.repo}/${source.branch}/${path}`;
  }

  async function fetchNote(source, path) {
    const url = buildUrl(source, path);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch ${path}: ${res.status}`);
    const raw = await res.text();
    const { meta, body } = parseFrontmatter(raw);
    const slug = path.split('/').pop().replace(/\.md$/, '');
    return {
      slug,
      path,
      repo: source.repo,
      title: meta.title || slug,
      date: meta.date || '',
      summary: meta.summary || '',
      author: meta.author || '',
      state: meta.state || 'edit',
      body
    };
  }

  let configPromise = null;
  function loadConfig() {
    if (!configPromise) {
      configPromise = fetch('/data/notes.json').then((r) => r.json());
    }
    return configPromise;
  }

  async function loadAllNotes() {
    const cached = getCache();
    if (cached) return cached;

    const config = await loadConfig();
    const tasks = [];
    config.sources.forEach((source) => {
      source.files.forEach((path) => {
        tasks.push(fetchNote(source, path));
      });
    });
    const allNotes = await Promise.all(tasks);
    const notes = allNotes.filter((n) => n.state !== 'edit');

    const highlighted = new Set(config.highlighted || []);
    notes.forEach((n) => { n.pinned = highlighted.has(n.slug); });

    notes.sort((a, b) => {
      if (a.pinned !== b.pinned) return b.pinned ? 1 : -1;
      return (b.date || '').localeCompare(a.date || '');
    });

    setCache(notes);
    return notes;
  }

  // Render one card. Options:
  //   showFeatured: bool  — show "Featured" label
  //   hrefBase: string    — link prefix, e.g. 'notes/' from homepage, '' from notes page
  function renderEntry(note, options = {}) {
    const { showFeatured = false, hrefBase = '' } = options;
    const hash = `${hrefBase}#${note.slug}`;
    const parts = [];
    if (note.author) parts.push('By ' + escapeHtml(note.author));
    parts.push(escapeHtml(formatDate(note.date)));
    if (showFeatured && note.pinned) {
      parts.push('<span class="note-entry-featured">Featured</span>');
    }
    return `
      <div class="note-entry">
        <div class="note-entry-header">
          <h3 class="note-entry-title">
            <a href="${hash}">${escapeHtml(note.title)}</a>
          </h3>
        </div>
        <p class="note-entry-meta">${parts.join(' · ')}</p>
        ${note.summary
          ? `<p class="note-entry-summary">${escapeHtml(note.summary)} <a href="${hash}" class="read-full-link">read full -›</a></p>`
          : `<p class="note-entry-summary"><a href="${hash}" class="read-full-link">read full -›</a></p>`}
      </div>
    `;
  }

  global.NotesShared = {
    escapeHtml,
    formatDate,
    parseFrontmatter,
    loadAllNotes,
    renderEntry,
    getHighlighted: async function () {
      const config = await loadConfig();
      return config.highlighted || [];
    }
  };
})(window);