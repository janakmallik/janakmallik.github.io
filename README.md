# janakmallik.github.io

Minimalist personal website. Plain HTML/CSS/JS. No build step.

## Preview locally

1. Open this folder in VS Code.
2. Right-click `index.html` → **Open with Live Server**.
3. Edits save → browser auto-reloads.

On localhost, notes from this repo (`notes/_posts/`) fetch directly from Live Server — no push needed. Notes from external repos still fetch from GitHub.

## Add or edit a project

Open `data/projects.json`. Each entry looks like:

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

The grid shows up to 6 entries (4 on mobile). If you have more, the rest are behind "Show more".

## Add or edit a skill

Open `data/skills.json` — a flat array of strings:

```json
[
  "Python",
  "PyTorch",
  "scikit-learn"
]
```

Add, remove, or reorder entries. The Skills section renders in that exact order.

## Edit about text

Open `data/about.json`. Each string in `paragraphs` renders as one paragraph.

```json
{
  "paragraphs": [
    "First paragraph.",
    "Second paragraph (optional)."
  ]
}
```

## Add a note

Notes are markdown files. They can live in this repo (`notes/_posts/`) or in any other public GitHub repo.

**1. Write the note** as a `.md` file with frontmatter:

```markdown
---
title: "My note title"
date: 2025-12-05
summary: "One-line summary shown on the card."
author: Janak Mallik
state: publish
---

Content in Markdown.
```

- `title` — required
- `date` — required, `YYYY-MM-DD`
- `summary` — shown on the card, optional
- `author` — optional, comma-separated for multiple: `Janak Mallik, Robert Barg`
- `state` — `publish` to show, `edit` (or omit the field) to hide

**2. Register it** in `data/notes.json`:

```json
{
  "sources": [
    {
      "repo": "janakmallik/janakmallik.github.io",
      "branch": "main",
      "files": [
        "notes/_posts/my-note.md"
      ]
    },
    {
      "repo": "janakmallik/UrbanGen-AI",
      "branch": "main",
      "files": [
        "docs/test-note-from-urbangen.md"
      ]
    }
  ],
  "highlighted": ["my-note", "test-note-from-urbangen"],
  "perPage": 10
}
```

- **`sources`** — array of `{ repo, branch, files }`. Add a new repo by appending an object.
- **`files`** — every note path within that repo
- **`highlighted`** — slugs (filenames without `.md`) shown on homepage. First 4 render, in the order listed (then date-sorted among those 4).
- **`perPage`** — notes per page on `/notes/` (default 10)

**3. Commit both** — the note to its repo, `data/notes.json` to this repo. Live in ~1 min.

On localhost, notes in `notes/_posts/` work without pushing — they fetch from Live Server. Notes in external repos still require push to be visible.

### Hiding a draft

Set `state: edit` in frontmatter. The note stays in the repo but doesn't appear on the site (and isn't cached). Flip to `state: publish` when ready.

## Validate JSON before committing

A pre-commit hook runs `node validate.js` when any `.json` file is staged.
If JSON is broken, the commit is blocked. Fix the file and retry.

Run manually anytime:

```powershell
node validate.js
```

**Note:** `.git/hooks/` doesn't clone with the repo. If you clone this repo on another machine, recreate the hook. The hook content:

```sh
#!/bin/sh
if git diff --cached --name-only | grep -qE '\.json$'; then
  node validate.js || exit 1
fi
```

Save it as `.git/hooks/pre-commit` and `chmod +x` it.

## Editing JSON with VS Code autocomplete

`.vscode/settings.json` associates each JSON file with a schema from `schemas/`. VS Code gives autocomplete and inline validation while you edit. Typos show as red squiggles before you commit.

If you change a JSON structure, update the corresponding schema file in `schemas/`.

## Change theme colors

Edit `--bg`, `--text`, `--accent`, etc. in `styles.css` (`:root` and `[data-theme="dark"]`). The notes pages reuse these variables — no separate theme file.

## Files

- `index.html` — homepage structure and meta tags
- `404.html` — custom 404 page
- `styles.css` — layout, theme colors, responsive rules
- `script.js` — theme toggle, renders all JSON-driven sections
- `validate.js` — JSON validator (run via pre-commit hook)
- `assets/favicon.svg` — JM favicon
- `assets/photo.png` — hero photo
- `data/` — all content and config JSON
  - `data/projects.json` — AI/ML projects
  - `data/uni-projects.json` — University Projects
  - `data/courses.json` — Online Courses
  - `data/research.json` — Research + theses
  - `data/skills.json` — Skills chips
  - `data/about.json` — About paragraphs
  - `data/notes.json` — Notes sources + config
- `schemas/` — JSON schema files for VS Code autocomplete
- `.vscode/settings.json` — schema associations
- `notes/index.html` — notes list + reader entry point
- `notes/src/notes.css` — notes-specific styles
- `notes/src/notes.js` — list/reader logic, pagination
- `notes/src/shared.js` — fetch, parse, cache, render card (shared with homepage)
- `notes/src/shared.css` — card styles (shared with homepage)
- `notes/_posts/` — markdown notes for this repo

## Deploy

Push to GitHub. The repo is `janakmallik.github.io`, so GitHub Pages serves it at the root URL automatically.