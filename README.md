# Research Group Website

A static research group website built with [Astro](https://astro.build) and deployed on
**GitHub Pages**, designed for low-maintenance, AI-friendly updates:

- **Publications** — auto-generated Markdown entries from DOIs or ORCID iDs via the
  Crossref API (`scripts/fetch-publications.mjs`). A monthly GitHub Action opens a pull
  request with new entries for review.
- **News & highlights** — plain Markdown files; items marked `featured: true` appear on
  the home page. You decide which papers get a highlight.
- **People & research pages** — maintained by hand.
- **AI updates** — `AGENTS.md` in the repo root tells any AI coding assistant
  (Vibe, Claude Code, Copilot, …) exactly what it may edit and how to add content, so
  "add this new paper" becomes a one-line request that ends in a clean pull request.

## Quick start

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev          # live preview at http://localhost:4321
npm run build        # production build into dist/
```

## Deploy to GitHub Pages

1. Create a GitHub repository named `<username>.github.io` (user site, recommended) or
   any other name (project site).
2. Push this repository to GitHub (`main` branch).
3. In the repo: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. The included workflow (`.github/workflows/deploy.yml`) builds and publishes on every
   push to `main`.

⚠️ After creating the repo, set your real URL in `astro.config.mjs` (`site`). For a
**project site** (`username.github.io/repo-name`) also uncomment `base: '/<repo-name>'`.

## First-time setup checklist

1. `src/config.ts` — group name, tagline, contact, footer links.
2. `astro.config.mjs` — your final site URL (and `base` for project sites).
3. `src/pages/research.astro` — replace the placeholder research themes.
4. `src/content/people/` — replace the example profiles (one file per person, photo under
   `public/img/`).
5. `src/content/publications/` — delete the two example entries and add your own:
   `npm run fetch:publications -- --doi <DOI>` per paper, or list ORCID iDs in
   `scripts/publications-input.json` and let the monthly Action keep the list current.
6. `src/content/news/` — delete the example items, write highlights for selected papers.

## Publication automation

```bash
npm run fetch:publications                        # uses scripts/publications-input.json
node scripts/fetch-publications.mjs --doi <DOI>   # add a single paper now
node scripts/fetch-publications.mjs --orcid <ID>  # pull a person's recent works
node scripts/fetch-publications.mjs --dry-run --doi <DOI>   # preview only
```

- Entries already on disk are never duplicated — rerunning is always safe.
- Optional: add a `CROSSREF_MAILTO` secret (an email address) to the repo for Crossref's
  "polite pool" (faster, more reliable API responses).
- `.github/workflows/fetch-publications.yml` runs this monthly and opens a PR with the
  new entries via `peter-evans/create-pull-request`. Merging is up to you.

## Updating with AI assistance

The repo contains an `AGENTS.md` that documents content schemas, conventions, and
permission boundaries for AI assistants. Typical usage:

- *"Add this paper to the website: 10.1103/…"* → the agent fetches Crossref metadata,
  creates the entry, runs `npm run build`, and opens a PR.
- *"Write a highlight for our latest paper"* → the agent drafts a `featured: true` news
  item for your review.

## Project structure

```
├── AGENTS.md                        # instructions for AI assistants
├── astro.config.mjs                 # site URL / base path
├── scripts/
│   ├── fetch-publications.mjs       # Crossref (DOI / ORCID) → Markdown entries
│   └── publications-input.json      # configured DOIs / ORCID iDs
├── .github/workflows/
│   ├── deploy.yml                   # build + publish to GitHub Pages
│   └── fetch-publications.yml       # monthly publication sync (opens a PR)
└── src/
    ├── config.ts                    # group name, tagline, contact
    ├── content.config.ts             # collection schemas (publications/news/people)
    ├── content/
    │   ├── publications/             # one Markdown file per paper
    │   ├── news/                     # news & featured highlights
    │   └── people/                   # hand-maintained member profiles
    ├── components/                   # cards, publication items, header, footer
    ├── layouts/                      # base HTML layout
    ├── pages/                        # home, research, people, publications, news
    └── styles/global.css             # site-wide styling (no CSS framework needed)
```
