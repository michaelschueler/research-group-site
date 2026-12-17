import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

/**
 * Publications — one Markdown file per paper.
 * Entries can be added by hand or auto-generated with
 * `npm run fetch:publications` (see scripts/fetch-publications.mjs).
 */
const publications = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/publications' }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()),
    journal: z.string().optional(),
    date: z.coerce.date(),
    doi: z.string().optional(),
    link: z.string().url().optional(),
    abstract: z.string().optional(),
    tags: z.array(z.string()).default([]),
  }),
});

/**
 * News & highlights — one Markdown file per item.
 * Set `featured: true` to surface an item in the home page
 * "Selected highlights" section. Highlights are written by hand
 * (or by an AI assistant on explicit request) — not every paper needs one.
 */
const news = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/news' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    featured: z.boolean().default(false),
    // Optional: DOI or URL of the related paper
    paper: z.string().optional(),
    // Optional teaser text shown in cards and lists
    description: z.string().optional(),
    // Optional image path under /public
    image: z.string().optional(),
  }),
});

/**
 * People — maintained BY HAND (group leader descriptions, photos, etc.).
 * AI assistants must not edit this collection.
 */
const people = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/people' }),
  schema: z.object({
    name: z.string(),
    role: z.enum(['pi', 'postdoc', 'staff', 'phd', 'msc', 'alumni']),
    email: z.string().email().optional(),
    website: z.string().url().optional(),
    orcid: z.string().optional(),
    photo: z.string().optional(),
    startYear: z.number().optional(),
    description: z.string().optional(),
  }),
});

export const collections = { publications, news, people };
