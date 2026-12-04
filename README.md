# janakmallik.github.io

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
  "details": [
    "First bullet — the lead-in sentence that gets truncated on the card.",
    "Second bullet — hidden until Show more."
  ],
  "links": { "github": "https://github.com/..." }
}
```

The grid shows up to 6 entries. If you have more, the rest are behind "Show more".

## Add or edit a skill

Open `skills.json` — a flat array of strings:

```json
[
  "Python",
  "PyTorch",
  "scikit-learn"
]
```

Add, remove, or reorder entries. The Skills section on the page renders in that exact order.

## Edit about text

Open `about.json`. Each string in `paragraphs` renders as one paragraph.

```json
{
  "paragraphs": [
    "First paragraph.",
    "Second paragraph (optional)."
  ]
}
```

## Validate JSON before committing

A pre-commit hook runs `node validate.js` when any `.json` file is staged.
If JSON is broken, the commit is blocked. Fix the file and retry.

Run manually anytime:

```powershell
node validate.js
```

## Change theme colors

Edit `--bg`, `--text`, `--accent`, etc. in `styles.css` (`:root` and `[data-theme="dark"]`).

## Files

- `index.html` — page structure and meta tags
- `styles.css` — layout, theme colors, responsive rules
- `script.js` — theme toggle, renders all JSON-driven sections
- `projects.json` — AI/ML projects grid (Show more + Expand)
- `uni-projects.json` — University Projects list
- `courses.json` — Online Courses (specializations + short courses)
- `research.json` — Research papers + theses
- `skills.json` — Skills chips
- `about.json` — About section paragraphs
- `validate.js` — JSON validator (run via pre-commit hook)
- `favicon.svg` — JM favicon
- `assets/photo.png` — hero photo

## Deploy

Push to GitHub → Settings → Pages → Deploy from `main` branch (root).
Later, rename the repo to `janakmallik.github.io` to serve at the root URL.