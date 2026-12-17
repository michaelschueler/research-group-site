#!/usr/bin/env node
/**
 * Fetch publication metadata from Crossref and generate Markdown entries
 * in src/content/publications/.
 *
 * Sources of publications:
 *   1. DOIs listed in scripts/publications-input.json  (or given via --doi)
 *   2. ORCID iDs listed in scripts/publications-input.json (or given via --orcid)
 *      — resolved through the Crossref ORCID filter, so each ORCID is a single
 *        unauthenticated request.
 *
 * Already-known DOIs (present in any existing entry) are skipped, so the
 * script is safe to re-run monthly. It never deletes or rewrites existing
 * entries.
 *
 * Usage:
 *   node scripts/fetch-publications.mjs                # use publications-input.json
 *   node scripts/fetch-publications.mjs --doi 10.1016/j.physletb.2012.08.020
 *   node scripts/fetch-publications.mjs --orcid 0000-0002-1825-0097
 *   node scripts/fetch-publications.mjs --dry-run      # print, do not write
 *
 * Optional: set CROSSREF_MAILTO to give Crossref a contact for the
 * "polite pool" (faster, more reliable responses).
 */

import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const CONTENT_DIR = path.join(ROOT, 'src', 'content', 'publications');
const INPUT_FILE = path.join(ROOT, 'scripts', 'publications-input.json');

// ---------- CLI ----------
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const cliDois = [];
const cliOrcids = [];
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--doi') cliDois.push(args[++i]);
  if (args[i] === '--orcid') cliOrcids.push(args[++i]);
}

// ---------- helpers ----------
function slugify(text) {
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function shortHash(text) {
  let h = 0;
  for (const c of text) h = (h * 31 + c.charCodeAt(0)) | 0;
  return Math.abs(h).toString(36);
}

function formatDate(dateParts) {
  const [y = 1970, m = 1, d = 1] = dateParts;
  const mm = String(m).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  return `${y}-${mm}-${dd}`;
}

function formatAuthors(authorList) {
  return (authorList || []).map((a) => {
    if (a.family) {
      const given = (a.given || '')
        .split(/\s+/)
        .filter(Boolean)
        .map((p) => (/[^.]/.test(p) ? `${p[0]}.` : p))
        .join(' ');
      return given ? `${given} ${a.family}` : a.family;
    }
    return a.name || 'Unknown Author';
  });
}

async function crossrefFetch(url) {
  const sep = url.includes('?') ? '&' : '?';
  const mailto = process.env.CROSSREF_MAILTO ? `${sep}mailto=${process.env.CROSSREF_MAILTO}` : '';
  const res = await fetch(url + mailto, {
    headers: {
      'User-Agent': `research-group-site/1.0 (${process.env.CROSSREF_MAILTO || 'mailto:unset'})`,
    },
  });
  if (!res.ok) throw new Error(`Crossref ${res.status} for ${url}`);
  return res.json();
}

// ---------- existing DOIs ----------
async function existingDois(dir) {
  const dois = new Set();
  if (!existsSync(dir)) return dois;
  for (const file of await readdir(dir)) {
    if (!file.endsWith('.md')) continue;
    const text = await readFile(path.join(dir, file), 'utf8');
    const m = text.match(/^doi:\s*"?([^"\s]+)"?/m);
    if (m) dois.add(m[1].toLowerCase());
  }
  return dois;
}

// ---------- entry generation ----------
function entryFor(item) {
  const title = (item.title?.[0] ?? 'Untitled').replace(/\s+/g, ' ').trim();
  const doi = item.DOI;
  const dateParts = item.issued?.['date-parts']?.[0] ?? [item.created?.['date-parts']?.[0]?.[0] ?? new Date().getFullYear()];
  const authors = formatAuthors(item.author);
  const journal = item['container-title']?.[0];
  const year = dateParts[0];
  const firstSurname = item.author?.find((a) => a.family)?.family || 'paper';
  const fileName = `${year}-${slugify(firstSurname)}-${shortHash(doi)}.md`;

  const fm = [
    '---',
    `title: ${JSON.stringify(title)}`,
    'authors:',
    ...authors.map((a) => `  - ${JSON.stringify(a)}`),
    journal ? `journal: ${JSON.stringify(journal)}` : null,
    `date: ${formatDate(dateParts)}`,
    `doi: ${JSON.stringify(doi)}`,
    `link: ${JSON.stringify(`https://doi.org/${doi}`)}`,
    'tags: []',
    '---',
    '',
    `<!-- Auto-generated from Crossref on ${new Date().toISOString().slice(0, 10)}.`,
    '     Edit this file to add an abstract, tags, or corrections. -->',
    '',
  ].filter((l) => l !== null);

  return { fileName, content: fm.join('\n'), title, doi };
}

// ---------- main ----------
async function main() {
  let input = { dois: [], orcids: [], since: null };
  if (!cliDois.length && !cliOrcids.length && existsSync(INPUT_FILE)) {
    input = JSON.parse(await readFile(INPUT_FILE, 'utf8'));
  }

  const dois = [...new Set([...cliDois, ...(input.dois ?? [])])];
  const orcids = [...new Set([...cliOrcids, ...(input.orcids ?? [])])];
  const sinceYear = input.since ? Number(input.since) : null;

  if (!dois.length && !orcids.length) {
    console.log('No DOIs or ORCID iDs configured. Add them to scripts/publications-input.json');
    return;
  }

  const known = await existingDois(CONTENT_DIR);
  console.log(`Found ${known.size} existing publication(s) on disk.`);

  // Collect Crossref records
  const items = [];
  for (const doi of dois) {
    try {
      const { message } = await crossrefFetch(`https://api.crossref.org/works/${doi}`);
      items.push(message);
    } catch (err) {
      console.error(`  ! failed to fetch DOI ${doi}: ${err.message}`);
    }
  }
  for (const orcid of orcids) {
    try {
      // Single unauthenticated request per ORCID via the Crossref ORCID filter.
      const url =
        `https://api.crossref.org/works?filter=orcid:${orcid}` +
        `&rows=200&select=DOI,title,author,issued,container-title,type&sort=issued&order=desc`;
      const {
        message: { items: works },
      } = await crossrefFetch(url);
      const wantedTypes = new Set(['journal-article', 'article', 'proceedings-article']);
      items.push(...works.filter((w) => wantedTypes.has(w.type)));
      console.log(`ORCID ${orcid}: ${works.length} work(s) found.`);
    } catch (err) {
      console.error(`  ! failed to fetch ORCID ${orcid}: ${err.message}`);
    }
  }

  // Filter: skip known, skip too old, dedupe
  const fresh = [];
  const seen = new Set();
  for (const item of items) {
    const doi = item.DOI?.toLowerCase();
    if (!doi || known.has(doi) || seen.has(doi)) continue;
    const year = item.issued?.['date-parts']?.[0]?.[0];
    if (sinceYear && year && year < sinceYear) continue;
    seen.add(doi);
    fresh.push(item);
  }

  if (!fresh.length) {
    console.log('No new publications to add. Done.');
    return;
  }

  if (!dryRun) await mkdir(CONTENT_DIR, { recursive: true });

  for (const item of fresh) {
    const { fileName, content, title } = entryFor(item);
    const outPath = path.join(CONTENT_DIR, fileName);
    if (existsSync(outPath)) {
      console.log(`  = skip ${fileName} (file exists)`);
      continue;
    }
    if (dryRun) {
      console.log(`  [dry-run] would write ${fileName}: ${title}`);
    } else {
      await writeFile(outPath, content, 'utf8');
      console.log(`  + wrote ${fileName}: ${title}`);
    }
  }

  console.log(`${dryRun ? '[dry-run] ' : ''}${fresh.length} new publication entry(ies).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
