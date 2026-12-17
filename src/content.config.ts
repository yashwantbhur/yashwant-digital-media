import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Blog posts live in src/content/blog/*.md — add a file to publish a post.
const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    // Optional shorter title for Google results (aim for 60 characters or less).
    metaTitle: z.string().optional(),
    description: z.string().max(160),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    category: z.string(),
    author: z.string().default('Yashwant Digital Media'),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog };
