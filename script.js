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