/* ---------- THEME TOGGLE ---------- */
const themeBtn = document.getElementById('theme-toggle');
const root = document.documentElement;

function syncThemeIcon() {
  themeBtn.textContent = root.dataset.theme === 'dark' ? '☀' : '☾';
}
syncThemeIcon();

themeBtn.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', root.dataset.theme);
  syncThemeIcon();
});

/* ---------- PROJECTS ---------- */
const VISIBLE = 6;
let projects = [];

fetch('projects.json')
  .then((r) => r.json())
  .then((data) => {
    projects = data;
    render();
  })
  .catch((err) => {
    console.error('Could not load projects.json:', err);
    document.getElementById('projects-grid').innerHTML =
      '<p class="muted">Could not load projects.</p>';
  });

function render() {
  const grid = document.getElementById('projects-grid');
  const showAll = grid.dataset.showAll === 'true';
  const list = showAll ? projects : projects.slice(0, VISIBLE);

  grid.innerHTML = list
    .map(
      (p) => `
      <article class="card">
        <h3>${escapeHtml(p.title)}</h3>
        <p class="stack">${escapeHtml(p.stack)}</p>
        <p class="summary">${escapeHtml(p.summary)}</p>
        <button class="expand-btn" aria-expanded="false">Expand ▾</button>
        <div class="card-details" hidden>
          <p>${escapeHtml(p.details)}</p>
          ${
            p.links && p.links.github
              ? `<a href="${p.links.github}" target="_blank" rel="noopener">GitHub →</a>`
              : ''
          }
        </div>
      </article>`
    )
    .join('');

  grid.querySelectorAll('.expand-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const details = btn.nextElementSibling;
      const isHidden = details.hidden;
      details.hidden = !isHidden;
      btn.textContent = isHidden ? 'Close ▴' : 'Expand ▾';
      btn.setAttribute('aria-expanded', String(isHidden));
    });
  });

  const moreBtn = document.getElementById('show-more');
  moreBtn.hidden = projects.length <= VISIBLE;
  moreBtn.textContent = showAll ? 'Show less' : 'Show more';
}

document.getElementById('show-more').addEventListener('click', () => {
  const grid = document.getElementById('projects-grid');
  grid.dataset.showAll = grid.dataset.showAll === 'true' ? 'false' : 'true';
  render();
});

/* ---------- HELPERS ---------- */
function escapeHtml(s = '') {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ---------- YEAR ---------- */
document.getElementById('year').textContent = new Date().getFullYear();

/* ---------- COURSES ---------- */
function renderCourses(containerId, items) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!items || items.length === 0) {
    el.innerHTML = '<p class="muted">Nothing here yet.</p>';
    return;
  }
  el.innerHTML = items
    .map(
      (c) => `
      <div class="entry">
        <div class="entry-title">${escapeHtml(c.title)}</div>
        <div class="entry-meta">
          ${escapeHtml(c.provider)}
          ${c.url ? `· <a class="entry-link" href="${c.url}" target="_blank" rel="noopener">Credential →</a>` : ''}
        </div>
      </div>`
    )
    .join('');
}

fetch('courses.json')
  .then((r) => r.json())
  .then((data) => {
    renderCourses('specializations', data.specializations);
    renderCourses('short-courses', data.shortCourses);
  })
  .catch((err) => console.error('Could not load courses.json:', err));
  
  /* ---------- UNIVERSITY PROJECTS ---------- */
fetch('uni-projects.json')
  .then((r) => r.json())
  .then((data) => {
    const el = document.getElementById('uni-projects-list');
    if (!el) return;
    el.innerHTML = data
      .map(
        (p) => `
        <li>
          <strong>${escapeHtml(p.title)}</strong>
          ${p.url ? `· <a href="${p.url}" target="_blank" rel="noopener">GitHub Repo</a>` : ''}
          <br>
          <span class="muted">${escapeHtml(p.stack)}${p.summary ? `. ${escapeHtml(p.summary)}` : ''}</span>
        </li>`
      )
      .join('');
  })
  .catch((err) => console.error('Could not load uni-projects.json:', err));
  
  /* ---------- RESEARCH + THESES ---------- */
  fetch('research.json')
    .then((r) => r.json())
    .then((data) => {
      // Papers
      const rEl = document.getElementById('research-list');
      if (rEl) {
        rEl.innerHTML = (data.papers || [])
          .map(
            (p) => `
            <div class="entry">
              <div class="entry-title">${escapeHtml(p.title)}</div>
              <div class="entry-meta">
                ${escapeHtml(p.meta || '')} · DOI:
                <a href="${p.doiUrl}" target="_blank" rel="noopener">${escapeHtml(p.doi)}</a>
                ${p.project ? `· done under <a href="${p.project.url}" target="_blank" rel="noopener">${escapeHtml(p.project.label)}</a>` : ''}
              </div>
            </div>`
          )
          .join('');
      }
  
      // Theses
      const tEl = document.getElementById('theses-list');
      if (tEl) {
        tEl.innerHTML = (data.theses || [])
          .map(
            (t) => `
            <li>
              ${escapeHtml(t.title)}
              ${t.link ? `· <a href="${t.link.url}" target="_blank" rel="noopener">${escapeHtml(t.link.label)}</a>` : ''}
              ${t.note ? `<br><span class="muted">${escapeHtml(t.note)}</span>` : ''}
            </li>`
          )
          .join('');
      }
    })
    .catch((err) => console.error('Could not load research.json:', err));