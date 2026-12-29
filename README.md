# Digital Worlds

Five small, self-contained web experiences — published as static sites on GitHub Pages.

**Live:** https://electric-7.github.io/digital-worlds/

| # | World | What it is | Folder |
|---|-------|------------|--------|
| 01 | **YAKDAM** | A calm research workspace: capture sources, shape notes, draft evidence-backed briefs and generate citations. | [`yakdam/`](yakdam/) |
| 02 | **AETHER** | A deep-space listening array decoding the quietest signals in the galaxy. | [`sci-fi/`](sci-fi/) |
| 03 | **SIMULACRA** | A psychology field guide to the simulated mind — reaction test, bias patches, autonomy audit, grounding. | [`simulacra/`](simulacra/) |
| 04 | **MATRIX × REALITY** | A 3D interactive universe: choose the digital Matrix World or the human Real World, then cross The Bridge. | [`matrix-reality/`](matrix-reality/) |
| 05 | **SETU · सेतु** | The bilingual (नेपाली / English) bridge between Matrix and Reality — four animated themes: rain, nature, soul, freedom. | [`setu/`](setu/) |

## How it works

- Pure HTML, CSS and JavaScript. No build step, no frameworks, no package manager.
- Every font, script and 3D library is bundled locally — **no external network requests at runtime**.
- All routing is hash-based, so every world works from a sub-path on GitHub Pages (and from `file://`).
- Publishing: the repository root *is* the site. GitHub Pages serves `main` → `/`.

## Updating a world

Each world's source of truth lives in its own project folder in the workspace; `digital-worlds/` holds the published copies. To refresh a world after editing it, copy the folder over its twin here (YAKDAM: `index.html` + `assets/` → `yakdam/`), then commit and push.

## Licence

Personal project by [electric-7](https://github.com/electric-7).
