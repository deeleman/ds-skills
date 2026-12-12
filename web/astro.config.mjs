// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { remarkSkillLinks } from './src/lib/remark-skill-links.mjs';

const base = '/ds-skills';
const plugin = JSON.parse(readFileSync(new URL('../plugins/ds-skills/.claude-plugin/plugin.json', import.meta.url), 'utf8'));
const skills = plugin.skills.map((/** @type {string} */ path) => path.split('/').pop());

export default defineConfig({
  site: 'https://deeleman.github.io',
  base,
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    remarkPlugins: [[remarkSkillLinks, { base, skills }]],
  },
  vite: {
    // The flowchart and plugin manifest live outside web/.
    server: { fs: { allow: ['..'] } },
  },
});
