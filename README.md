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

## Add a note

Notes are markdown files that live in other GitHub repos. This site pulls them at runtime.

**1. Write the note** in the other repo (e.g. `UrbanGen-AI/docs/my-note.md`):

```markdown
---
title: "My note title"
date: 2025-12-05
summary: "One-line summary shown on the card."
---

Content in Markdown.
```

**2. Register it** in `notes.json` — add the path to the source's `files` array:

```json
{
  "sources": [
    {
      "repo": "janakmallik/UrbanGen-AI",
      "branch": "main",
      "files": [
        "docs/test-note-from-urbangen.md",
        "docs/my-note.md"
      ]
    }
  ],
  "highlighted": ["test-note-from-urbangen", "my-note"],
  "perPage": 10
}
```

- **`files`** — every note you want on the site
- **`highlighted`** — slugs (filenames without `.md`) shown on homepage; 3 max render
- **`perPage`** — notes per page on `/notes/` (default 10)

**3. Commit both** — the note to its repo, `notes.json` to this repo. Live in ~1 minute.

Add another repo by appending to `sources` — same shape.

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