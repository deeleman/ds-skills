import { getCollection, type CollectionEntry } from 'astro:content';
import { url } from './skills';

export type ComponentPage = CollectionEntry<'components'>;

/** Every page of the Components SDK section, in reading order. */
export async function getComponentPages(): Promise<ComponentPage[]> {
  return (await getCollection('components')).sort((a, b) => a.data.order - b.data.order);
}

/** The overview is the section's index. */
export const componentUrl = (id: string) => url(id === 'overview' ? 'components/' : `components/${id}/`);
