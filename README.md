# janakmallik-site

Minimalist personal website. Plain HTML/CSS/JS. No build step.

## Preview locally

1. Open this folder in VS Code.
2. Right-click `index.html` → **Open with Live Server**.
3. Edits save → browser auto-reloads.

## Add or edit a project

Open `projects.json`. Each entry looks like:

```json
{
  "title": "Project name",
  "stack": "Tech · Tech · Tech",
  "summary": "One-line summary.",
  "details": "Longer description shown when expanded.",
  "links": { "github": "https://github.com/..." }
}
```

The grid shows the first 6 entries. Rest are behind "Show more".

## Change theme colors

Edit `--bg`, `--text`, `--accent`, etc. in `styles.css` (`:root` and `[data-theme="dark"]`).

## Deploy

Push to GitHub → Settings → Pages → Deploy from `main` branch (root).
Later, rename the repo to `janakmallik.github.io` to serve at the root URL.