import { getCollection, type CollectionEntry } from 'astro:content';
import { site } from '../data/site';

export type Skill = CollectionEntry<'skills'>;

/** Every skill page, in flowchart order. Fails the build when pages and plugin.json disagree. */
export async function getSkills(): Promise<Skill[]> {
  const skills = await getCollection('skills');
  const pages = new Set(skills.map((s) => s.id));
  const shipped = new Set(site.skillIds);
  const missing = [...shipped].filter((id) => !pages.has(id));
  const extra = [...pages].filter((id) => !shipped.has(id));
  if (missing.length || extra.length) {
    throw new Error(
      [
        missing.length && `Skills with no page in web/src/content/skills: ${missing.join(', ')}`,
        extra.length && `Pages for skills plugin.json does not list: ${extra.join(', ')}`,
      ]
        .filter(Boolean)
        .join('\n'),
    );
  }
  return skills.sort((a, b) => a.data.order - b.data.order);
}

/** Prefixes a site path with the deploy base. */
export function url(path = ''): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}

export const skillUrl = (id: string) => url(`skills/${id}/`);

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Renders the small inline Markdown used in frontmatter: `code`, **bold** and [links](/to/this/site/).
 * A code span naming a skill, such as `/ds-audit`, links to its page.
 */
export function inline(text: string): string {
  return escape(text)
    .replace(/`([^`]+)`/g, (_, code: string) => {
      const skill = /^\/(ds-[a-z-]+)$/.exec(code)?.[1];
      return skill && site.skillIds.includes(skill)
        ? `<a class="skill-ref" href="${skillUrl(skill)}"><code>${code}</code></a>`
        : `<code>${code}</code>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\((\/[^)\s]+)\)/g, (_, label: string, path: string) => `<a href="${url(path)}">${label}</a>`);
}

/** The segments of an item that is nothing but a file path in a code span, or undefined for any other text. */
export function pathSegments(text: string): string[] | undefined {
  const path = /^`([^`/][^`]*\/[^`]+)`$/.exec(text)?.[1];
  return path?.split('/').filter(Boolean);
}
