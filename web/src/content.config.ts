import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { propTableIds } from './data/component-props';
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

/** How to use the Primitive Components `/ds-components` installs. */
const components = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/components' }),
  schema: z.object({
    title: z.string(),
    /** Position in the sidebar and for prev/next links. */
    order: z.number(),
    tagline: z.string(),
    description: z.string(),
    /** Prop tables to show, from data/component-props.ts. */
    props: z.array(z.enum(propTableIds)).default([]),
  }),
});

export const collections = { skills, components };
