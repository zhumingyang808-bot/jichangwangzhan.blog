import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const articleSchema = z.object({
  title: z.string(),
  description: z.string(),
  pubDate: z.string(),
  updatedDate: z.string(),
  category: z.string(),
  primaryKeyword: z.string(),
  intent: z.string(),
  summary: z.string(),
  relatedBrands: z.array(z.string()).default([]),
  relatedLinks: z
    .array(
      z.object({
        label: z.string(),
        href: z.string(),
      })
    )
    .default([]),
  status: z.enum(['ready', 'pending', 'draft']).default('ready'),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/guides' }),
  schema: articleSchema,
});

const knowledge = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/knowledge' }),
  schema: articleSchema,
});

export const collections = { guides, knowledge };
