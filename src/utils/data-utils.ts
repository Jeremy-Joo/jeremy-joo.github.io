import { type CollectionEntry, getCollection } from 'astro:content';
import { categories, categoryOf } from '../data/categories';

export type Project = CollectionEntry<'projects'> | CollectionEntry<'drafts'>;

export async function getProjects(): Promise<Project[]> {
    const published = await getCollection('projects');
    const drafts = import.meta.env.DEV ? await getCollection('drafts') : [];
    const draftIds = new Set(drafts.map((d) => d.id));
    return [...published.filter((p) => !draftIds.has(p.id)), ...drafts].sort((a, b) => b.data.updatedDate.getTime() - a.data.updatedDate.getTime());
}

// 프로젝트가 하나도 없는 분류는 메뉴에 내놓지 않는다.
export async function getCategories() {
    const all = await getProjects();
    return categories.map((category) => ({ category, projects: all.filter((p) => categoryOf(p).id === category.id) })).filter(({ projects }) => projects.length > 0);
}
