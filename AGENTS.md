# AGENTS.md — Instructions for AI assistants working on this repository

This website is a static site built with [Astro](https://astro.build) and deployed to
GitHub Pages. Content is plain Markdown in typed collections; the build validates every
entry against the schemas in `src/content.config.ts`.

## What you may edit

| Path | Allowed? |
|---|---|
| `src/content/publications/*.md` | ✅ Create new entries (follow the schema) |
| `src/content/news/*.md` | ✅ Create/edit, **but only when explicitly asked** |
| `scripts/publications-input.json` | ✅ Add DOIs / ORCID iDs when asked |
| `src/content/people/` | ❌ Never — maintained by hand |
| `src/pages/`, `src/components/`, `src/layouts/`, `src/styles/`, `src/config.ts` | ❌ Never — unless the user explicitly requests a design change |
| `astro.config.mjs`, `.github/workflows/` | ❌ Never — infrastructure |

## How to add a publication

Preferred: use the fetch script, which pulls correct metadata from Crossref.

```bash
node scripts/fetch-publications.mjs --doi <DOI>          # add one paper
node scripts/fetch-publications.mjs --orcid <ORCID>       # add a person's recent works
node scripts/fetch-publications.mjs --dry-run --doi <DOI> # preview without writing
```

The script skips DOIs already present, so it is always safe to run.

Manual fallback — create `src/content/publications/<year>-<first-author>-<short-id>.md`:

```markdown
---
title: "Full paper title"
authors:
  - "A. Author"
  - "M. Schueler"
journal: "Journal Name"
date: 2026-01-15
doi: "10.0000/example"
link: "https://doi.org/10.0000/example"
abstract: "Optional — shown as a collapsible section."
tags: []          # optional, e.g. [RIXS, vdW magnets]
---
```

Rules:
- One file per publication; never edit or delete existing entries unless asked.
- Keep author names in a consistent format (`A. B. Surname`).
- Verify metadata against Crossref (`https://api.crossref.org/works/<DOI>`) — do not invent
  DOIs, titles, or dates.
- Papers that Nicola Colonna is responsible for are **not** group publications — never add
  them, even as a co-author (he is a tenure-track scientist at PSI associated with the group).

## How to write a news item or highlight

Only when the user explicitly asks for one (highlights are editorial — for *selected*
papers only, not every paper). Create `src/content/news/<year>-<slug>.md`:

```markdown
---
title: "Short catchy title"
date: 2026-03-02
featured: true            # true → appears on the home page highlights section
paper: "doi:10.0000/example"  # optional link to the related paper
description: "One-sentence teaser shown in cards."
---

Two or three paragraphs of plain Markdown. Avoid hype; explain what was found
and why it matters.
```

- `featured: true` is reserved for research highlights; use `false` for general news.
- The tone is factual and modest, in the group's voice.

## Verification

Before considering any content change done, run:

```bash
npm run build
```

The build fails on schema violations (missing title, bad date format, wrong `link` URL,
etc.), so a clean build means the entries are valid. Never commit a red build.

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and publishes to
GitHub Pages. A monthly workflow opens a PR with new Crossref publications — merging that
PR is the user's decision.
