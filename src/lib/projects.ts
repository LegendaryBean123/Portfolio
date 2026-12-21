import { getCollection, type CollectionEntry } from 'astro:content';

export type Project = CollectionEntry<'projects'>;
export type Category = Project['data']['category'];

/** All projects, optionally limited to one category, in display order (`order`, then title). */
export async function getProjects(category?: Category): Promise<Project[]> {
  const all = await getCollection('projects', (p) => !category || p.data.category === category);
  return all.sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

export const categoryLabel: Record<Category, string> = {
  ai: 'AI / ML',
  games: 'Games',
  quant: 'Quant',
  misc: 'Misc',
};
