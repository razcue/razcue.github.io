import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const blog = defineCollection({
  // Entry ids are the file path without extension: en/<slug>, es/<slug>
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    // Shorter <title> for search results when `title` is over ~60 characters
    seoTitle: z.string().optional(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updatedDate: z.coerce.date().optional(),
    heroImage: z.string().optional(),
    tags: z.array(z.string()),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
    readingTime: z.number(),
    locale: z.enum(['en', 'es']),
    // Optional project links
    liveUrl: z.url().optional(),
    githubUrl: z.url().optional(),
  }),
});

export const collections = { blog };
