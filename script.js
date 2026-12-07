/* ---------- THEME TOGGLE ---------- */
const themeBtn = document.getElementById('theme-toggle');
const root = document.documentElement;

function syncThemeIcon() {
  themeBtn.textContent = root.dataset.theme === 'dark' ? '☀' : '⏾';
}
syncThemeIcon();

// Re-sync icon on bfcache restore
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    const t = localStorage.getItem('theme');
    if (t) root.dataset.theme = t;
    syncThemeIcon();
  }
});

themeBtn.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('theme', root.dataset.theme);
  syncThemeIcon();
});

/* ---------- PROJECTS ---------- */
const TRUNCATE = 179;
let projects = [];

function visibleCount() {
  return window.matchMedia('(max-width: 640px)').matches ? 4 : 6;
}

function coursesVisibleCount() {
  return window.matchMedia('(max-width: 640px)').matches ? 5 : 8;
}

fetch('data/projects.json')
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
  const list = showAll ? projects : projects.slice(0, visibleCount());

  grid.innerHTML = list
    .map((p) => {
      const bullets = Array.isArray(p.details) ? p.details : [];

      const expandedHtml = bullets.length
        ? `<ul class="card-bullets card-expanded" hidden>${bullets
            .map((b) => `<li>${escapeHtml(b)}</li>`)
            .join('')}</ul>`
        : '';

      const collapsedHtml = `<ul class="card-bullets card-collapsed" data-full="${escapeHtml(JSON.stringify(bullets))}"></ul>`;

      const lessHtml = `<div class="card-less" hidden><a href="#" class="show-less-link">show less</a></div>`;
      
      return `
        <article class="card">
          <h3>
            <span>${escapeHtml(p.title)}</span>
            ${p.links && p.links.github ? `<a class="card-github" href="${p.links.github}" target="_blank" rel="noopener">GitHub ↗</a>` : ''}
          </h3>
          <p class="stack">${escapeHtml(p.stack)}</p>
          <div class="card-body">
            ${collapsedHtml}
            ${expandedHtml}
            ${lessHtml}
          </div>
        </article>`;
    })
    .join('');

    void grid.offsetHeight;

    grid.querySelectorAll('.card-body').forEach((body) => {
      const collapsedList = body.querySelector('.card-collapsed');
      const expandedList = body.querySelector('.card-expanded');
      const lessLink = body.querySelector('.show-less-link');
      const lessDiv = body.querySelector('.card-less');

      if (!collapsedList) return;

      const bullets = JSON.parse(collapsedList.dataset.full || '[]');
      const lineHeight = parseFloat(getComputedStyle(collapsedList).lineHeight) || 22;
      const maxHeight = lineHeight * 4;

      const measure = document.createElement('ul');
      measure.className = 'card-bullets';
      measure.style.cssText = `position:absolute;visibility:hidden;width:${collapsedList.offsetWidth}px;font-size:${getComputedStyle(collapsedList).fontSize};padding-left:${getComputedStyle(collapsedList).paddingLeft};`;
      document.body.appendChild(measure);

      let visibleCount = 0;
      for (let i = 0; i < bullets.length; i++) {
        const li = document.createElement('li');
        li.textContent = bullets[i];
        measure.appendChild(li);
        if (measure.scrollHeight > maxHeight + 1) {
          measure.removeChild(li);
          break;
        }
        visibleCount++;
      }

      if (visibleCount === bullets.length) {
        collapsedList.innerHTML = bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join('');
        measure.remove();
        if (expandedList) expandedList.hidden = true;
        if (lessDiv) lessDiv.hidden = true;
        return;
      }

      measure.remove();

      collapsedList.innerHTML = bullets
        .slice(0, visibleCount)
        .map((b) => `<li>${escapeHtml(b)}</li>`)
        .join('');

      const lastLi = document.createElement('li');
      collapsedList.appendChild(lastLi);

      const nextBullet = bullets[visibleCount] || '';
      let lo = 0;
      let hi = nextBullet.length;
      while (lo < hi) {
        const mid = Math.ceil((lo + hi) / 2);
        lastLi.innerHTML = `${escapeHtml(nextBullet.slice(0, mid))}… <a href="#" class="show-more-link">show more</a>`;
        if (collapsedList.scrollHeight <= maxHeight + 1) lo = mid;
        else hi = mid - 1;
      }

      let cut = lo;
      const space = nextBullet.lastIndexOf(' ', cut);
      if (space > 0 && cut - space < 30) cut = space;

      const truncatedTail = nextBullet.slice(0, cut).trimEnd();
      lastLi.innerHTML = `${escapeHtml(truncatedTail)}… <a href="#" class="show-more-link">show more</a>`;

      const moreLink = lastLi.querySelector('.show-more-link');

      if (moreLink) {
        moreLink.addEventListener('click', (e) => {
          e.preventDefault();
          collapsedList.hidden = true;
          if (expandedList) expandedList.hidden = false;
          if (lessDiv) lessDiv.hidden = false;
        });
      }

      if (lessLink) {
        lessLink.addEventListener('click', (e) => {
          e.preventDefault();
          collapsedList.hidden = false;
          if (expandedList) expandedList.hidden = true;
          if (lessDiv) lessDiv.hidden = true;

          // Scroll the card back into view, centered
          const card = body.closest('.card');
          if (card) {
            const rect = card.getBoundingClientRect();
            const cardCenterY = rect.top + window.scrollY + rect.height / 2;
            const targetY = cardCenterY - window.innerHeight * 0.35;
            window.scrollTo({ top: targetY, behavior: 'smooth' });
          }
        });
      }
    });

  const moreBtn = document.getElementById('show-more');
  if (moreBtn) {
    moreBtn.hidden = projects.length <= visibleCount();
    moreBtn.textContent = showAll ? 'Show less' : 'Show more';
  }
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
let allSpecs = [];
let allShort = [];
let specsShowAll = false;
let shortShowAll = false;

function renderCoursesList(containerId, items, showAll) {
  const el = document.getElementById(containerId);
  if (!el) return;
  if (!items || items.length === 0) {
    el.innerHTML = '<p class="muted">Nothing here yet.</p>';
    return;
  }
  const list = showAll ? items : items.slice(0, coursesVisibleCount());
  el.innerHTML = list
    .map(
      (c) => `
      <div class="entry">
        <div class="entry-title">${escapeHtml(c.title)}</div>
        <div class="entry-meta">
          ${escapeHtml(c.provider)}
          ${c.url ? `· <a class="entry-link" href="${c.url}" target="_blank" rel="noopener">Credential ↗</a>` : ''}
        </div>
      </div>`
    )
    .join('');
}

function renderAllCourses() {
  renderCoursesList('specializations', allSpecs, specsShowAll);
  renderCoursesList('short-courses', allShort, shortShowAll);

  const specBtn = document.getElementById('show-more-specs');
  if (specBtn) {
    specBtn.hidden = allSpecs.length <= coursesVisibleCount();
    specBtn.textContent = specsShowAll ? 'Show less' : 'Show more';
  }

  const shortBtn = document.getElementById('show-more-short');
  if (shortBtn) {
    shortBtn.hidden = allShort.length <= coursesVisibleCount();
    shortBtn.textContent = shortShowAll ? 'Show less' : 'Show more';
  }
}

fetch('data/courses.json')
  .then((r) => r.json())
  .then((data) => {
    allSpecs = data.specializations || [];
    allShort = data.shortCourses || [];
    renderAllCourses();

    const specBtn = document.getElementById('show-more-specs');
    if (specBtn) {
      specBtn.addEventListener('click', () => {
        specsShowAll = !specsShowAll;
        renderAllCourses();
      });
    }

    const shortBtn = document.getElementById('show-more-short');
    if (shortBtn) {
      shortBtn.addEventListener('click', () => {
        shortShowAll = !shortShowAll;
        renderAllCourses();
      });
    }
  })
  .catch((err) => console.error('Could not load courses.json:', err));
  
  /* ---------- UNIVERSITY PROJECTS ---------- */
fetch('data/uni-projects.json')
  .then((r) => r.json())
  .then((data) => {
    const el = document.getElementById('uni-projects-list');
    if (!el) return;
    el.innerHTML = data
      .map(
        (p) => `
        <div class="entry">
          <div class="entry-title uni-entry-title">
            <span>${escapeHtml(p.title)}</span>
            ${p.url ? `<a class="card-github" href="${p.url}" target="_blank" rel="noopener">GitHub ↗</a>` : ''}
          </div>
          <div class="entry-meta">
            ${escapeHtml(p.stack)}${p.summary ? `. ${escapeHtml(p.summary)}` : ''}
          </div>
        </div>`
      )
      .join('');
  })
  .catch((err) => console.error('Could not load uni-projects.json:', err));
  
  /* ---------- RESEARCH + THESES ---------- */
  fetch('data/research.json')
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
                <a href="${p.doiUrl}" target="_blank" rel="noopener">${escapeHtml(p.doi)}${p.doiSource ? `<span class="muted"> (${escapeHtml(p.doiSource)}</span>↗<span class="muted">)</span>` : ''}</a>
                ${p.project ? `· Done under <a href="${p.project.url}" target="_blank" rel="noopener">${escapeHtml(p.project.label)}${p.project.source ? `<span class="muted"> (${escapeHtml(p.project.source)}</span>↗<span class="muted">)</span>` : ' ↗'}</a>` : ''}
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
              ${t.link ? `· <a href="${t.link.url}" target="_blank" rel="noopener">${escapeHtml(t.link.label)}${t.link.source ? `<span class="muted"> (${escapeHtml(t.link.source)}</span>↗<span class="muted">)</span>` : ' ↗'}</a>` : ''}
              ${t.note ? `<br><span class="muted">${escapeHtml(t.note)}</span>` : ''}
            </li>`
          )
          .join('');
      }
    })
    .catch((err) => console.error('Could not load research.json:', err));
    
    /* ---------- RESPONSIVE RE-RENDER ---------- */
    let resizeTimer;
    
    function rerenderPreservingExpanded() {
      const grid = document.getElementById('projects-grid');
      if (!grid) return;
    
      const expandedTitles = new Set();
      grid.querySelectorAll('.card').forEach((card) => {
        const collapsed = card.querySelector('.card-collapsed');
        if (collapsed && collapsed.hidden) {
          const title = card.querySelector('h3 > span')?.textContent;
          if (title) expandedTitles.add(title);
        }
      });
    
      render();
    
      if (expandedTitles.size === 0) return;
    
      grid.querySelectorAll('.card').forEach((card) => {
        const title = card.querySelector('h3 > span')?.textContent;
        if (!title || !expandedTitles.has(title)) return;

        const collapsed = card.querySelector('.card-collapsed');
        const expanded = card.querySelector('.card-expanded');
        const less = card.querySelector('.card-less');

        if (collapsed) collapsed.hidden = true;
        if (expanded) expanded.hidden = false;
        if (less) less.hidden = false;
      });

      renderAllCourses();
    }
    
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(rerenderPreservingExpanded, 200);
    });
    
    window.addEventListener('orientationchange', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(rerenderPreservingExpanded, 200);
    });
    
    /* ---------- BACK TO TOP ---------- */
    const backToTop = document.getElementById('back-to-top');
    if (backToTop) {
      const toggleBackToTop = () => {
        backToTop.hidden = window.scrollY < 400;
      };
      window.addEventListener('scroll', toggleBackToTop, { passive: true });
      toggleBackToTop();
    
      backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }
    
    /* ---------- SKILLS ---------- */
    fetch('data/skills.json')
      .then((r) => r.json())
      .then((data) => {
        const el = document.getElementById('skills-chips');
        if (!el) return;
        el.innerHTML = data
          .map((skill) => `<span class="chip">${escapeHtml(skill)}</span>`)
          .join('');
      })
      .catch((err) => console.error('Could not load skills.json:', err));
      
      /* ---------- ABOUT ---------- */
      fetch('data/about.json')
        .then((r) => r.json())
        .then((data) => {
          const el = document.getElementById('about-content');
          if (!el) return;
          const paragraphs = data.paragraphs || [];
          el.innerHTML = paragraphs
            .map((p) => `<p>${escapeHtml(p)}</p>`)
            .join('');
        })
        .catch((err) => console.error('Could not load about.json:', err));
        
        /* ---------- NOTES (homepage) ---------- */
        async function loadHomepageNotes() {
          const container = document.getElementById('notes-home-list');
          if (!container) return;
        
          try {
            const notes = await NotesShared.loadAllNotes();
            const highlightedSlugs = (await NotesShared.getHighlighted()) || [];
            const pinned = highlightedSlugs
              .slice(0, 4)
              .map((slug) => notes.find((n) => n.slug === slug))
              .filter(Boolean)
              .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        
            if (pinned.length === 0) {
              container.innerHTML = '<p class="muted">No notes yet.</p>';
              return;
            }
        
            container.innerHTML = pinned
              .map((n) => NotesShared.renderEntry(n, { showFeatured: false, hrefBase: 'notes/' }))
              .join('');
        
            const seeAll = document.getElementById('notes-see-all');
            if (seeAll && notes.length > 3) seeAll.hidden = false;
        
          } catch (err) {
            console.error('Could not load homepage notes:', err);
            container.innerHTML = '<p class="muted">Could not load notes.</p>';
          }
        }
        
        loadHomepageNotes();