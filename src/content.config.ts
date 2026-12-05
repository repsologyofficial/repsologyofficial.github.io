import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  // ar/<slug>.md and en/<slug>.md — the file name is the URL slug
  loader: glob({ base: './src/content/posts', pattern: '**/*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    description: z.string().default(''),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.string(),
    also: z.array(z.string()).default([]),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    coverAlt: z.string().default(''),
    author: z.string().optional(),
    featured: z.boolean().default(false),
    /** Show a download button on the article */
    download: z.boolean().default(false),
    /** Optional file to download instead of a PDF of the article */
    file: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const jobs = defineCollection({
  loader: glob({ base: './src/content/jobs', pattern: '**/*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    title: z.string(),
    company: z.string().default(''),
    location: z.string().default(''),
    type: z.string().default(''),
    date: z.coerce.date(),
    apply: z.string().default(''),
    open: z.boolean().default(true),
  }),
});

const library = defineCollection({
  // Files people can download (E-books, reports, guides). The file name is the URL slug.
  loader: glob({ base: './src/content/library', pattern: '**/*.md', generateId: ({ entry }) => entry.replace(/\.md$/, '') }),
  schema: z.object({
    title: z.string(),
    slug: z.string().optional(),
    description: z.string().default(''),
    date: z.coerce.date(),
    topic: z.string(),
    fileLang: z.enum(['ar', 'en']).default('ar'),
    file: z.string(),
    cover: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.md' }),
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
  }),
});

export const collections = { posts, jobs, library, pages };
