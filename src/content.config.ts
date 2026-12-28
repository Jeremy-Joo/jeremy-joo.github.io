import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { defineCollection } from 'astro:content';

const pages = defineCollection({
    loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
    schema: z.object({ title: z.string(), description: z.string().optional() })
});

const projectSchema = z.object({
    title: z.string(),
    summary: z.string(),
    tags: z.array(z.string()).default([]),
    startDate: z.coerce.date().optional(),
    updatedDate: z.coerce.date(),
    featured: z.boolean().default(false),
    links: z.array(z.object({ text: z.string(), href: z.url() })).default([])
});

// 두 폴더 모두 scripts/collect.mjs가 만든다. drafts는 미리보기(dev)에서만 화면에 나온다.
const projects = defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/projects' }),
    schema: projectSchema
});
const drafts = defineCollection({
    loader: glob({ pattern: import.meta.env.DEV ? '*.md' : '__none__.md', base: './src/content/drafts' }),
    schema: projectSchema
});

export const collections = { pages, projects, drafts };
