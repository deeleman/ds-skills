/**
 * Links every `/ds-<name>` code span in Markdown bodies to that skill's page,
 * as `inline()` does for frontmatter.
 * @param {{ base: string, skills: string[] }} options
 */
export function remarkSkillLinks({ base, skills }) {
  // Without this, a base of '/' makes '//skills/…', which browsers read as another host.
  const root = base.replace(/\/$/, '');
  const walk = (node) => {
    if (!node.children) return;
    node.children = node.children.map((child) => {
      const skill = child.type === 'inlineCode' && /^\/(ds-[a-z-]+)$/.exec(child.value)?.[1];
      if (skill && skills.includes(skill)) {
        return {
          type: 'link',
          url: `${root}/skills/${skill}/`,
          data: { hProperties: { className: ['skill-ref'] } },
          children: [child],
        };
      }
      if (child.type !== 'link') walk(child);
      return child;
    });
  };
  return walk;
}
