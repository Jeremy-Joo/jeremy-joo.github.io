import { type CollectionEntry, getCollection } from 'astro:content';

export type Project = CollectionEntry<'projects'> | CollectionEntry<'drafts'>;

export async function getProjects(): Promise<Project[]> {
    const published = await getCollection('projects');
    const drafts = import.meta.env.DEV ? await getCollection('drafts') : [];
    const draftIds = new Set(drafts.map((d) => d.id));
    return [...published.filter((p) => !draftIds.has(p.id)), ...drafts].sort((a, b) => b.data.updatedDate.getTime() - a.data.updatedDate.getTime());
}
