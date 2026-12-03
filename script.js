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
const TRUNCATE = 200;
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

function truncateAt(text, max) {
  if (!text || text.length <= max) return null;
  const slice = text.slice(0, max);
  const cut = slice.lastIndexOf(' ');
  return slice.slice(0, cut > 0 ? cut : max).trimEnd();
}

function render() {
  const grid = document.getElementById('projects-grid');
  const showAll = grid.dataset.showAll === 'true';
  const list = showAll ? projects : projects.slice(0, VISIBLE);

  grid.innerHTML = list
    .map((p) => {
      const bullets = Array.isArray(p.details) ? p.details : [];
      const lead = bullets[0] || '';
      const rest = bullets.slice(1);
      const truncated = truncateAt(lead, TRUNCATE);
      const hasMore = truncated !== null || rest.length > 0;

      let leadHtml = '';
      if (truncated) {
        leadHtml = `<span class="card-text card-truncated">${escapeHtml(truncated)}… </span>
                    <span class="card-full" hidden>${escapeHtml(lead)}</span>`;
      } else {
        leadHtml = `<span class="card-text">${escapeHtml(lead)}</span>`;
      }
      
      if (hasMore) {
        leadHtml += ` <span class="card-more"><a href="#" class="show-more-link">show more</a></span>`;
      }

      const restHtml = rest.length
        ? `<ul class="card-bullets" hidden>${rest.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
        : '';

      const lessHtml = hasMore
        ? `<div class="card-less" hidden><a href="#" class="show-less-link">show less</a></div>`
        : '';

      return `
        <article class="card">
          <h3>
            <span>${escapeHtml(p.title)}</span>
            ${p.links && p.links.github ? `<a class="card-github" href="${p.links.github}" target="_blank" rel="noopener">GitHub ↗</a>` : ''}
          </h3>
          <p class="stack">${escapeHtml(p.stack)}</p>
          <div class="card-body">
            ${leadHtml}
            ${restHtml}
            ${lessHtml}
          </div>
        </article>`;
    })
    .join('');

  grid.querySelectorAll('.card-body').forEach((body) => {
    const moreLink = body.querySelector('.show-more-link');
    const lessLink = body.querySelector('.show-less-link');
    const truncatedSpan = body.querySelector('.card-truncated');
    const fullSpan = body.querySelector('.card-full');
    const moreSpan = body.querySelector('.card-more');
    const bullets = body.querySelector('.card-bullets');
    const lessDiv = body.querySelector('.card-less');

    if (moreLink) {
      moreLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (truncatedSpan) truncatedSpan.hidden = true;
        if (fullSpan) fullSpan.hidden = false;
        if (moreSpan) moreSpan.hidden = true;
        if (bullets) bullets.hidden = false;
        if (lessDiv) lessDiv.hidden = false;
      });
    }
    if (lessLink) {
      lessLink.addEventListener('click', (e) => {
        e.preventDefault();
        if (truncatedSpan) truncatedSpan.hidden = false;
        if (fullSpan) fullSpan.hidden = true;
        if (moreSpan) moreSpan.hidden = false;
        if (bullets) bullets.hidden = true;
        if (lessDiv) lessDiv.hidden = true;
      });
    }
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