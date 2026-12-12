import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { stageIds } from './data/stages';

const skills = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/skills' }),
  schema: z.object({
    stage: z.enum(stageIds),
    /** Position in flowchart order, for sorting and prev/next links. */
    order: z.number(),
    tagline: z.string(),
    description: z.string(),
    produces: z.string(),
    badge: z.enum(['start-here', 'optional']).optional(),
    reads: z.array(z.string()),
    writes: z.array(z.string()),
    examples: z.array(z.object({ prompt: z.string(), note: z.string() })).min(1),
    can: z.array(z.string()).min(1),
    cannot: z.array(z.string()).min(1),
    faq: z.array(z.object({ q: z.string(), a: z.string() })).min(1),
    next: z.array(z.object({ skill: z.string(), why: z.string() })),
  }),
});

export const collections = { skills };
