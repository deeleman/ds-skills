import plugin from '../../../plugins/ds-skills/.claude-plugin/plugin.json';

export const site = {
  name: 'ds-skills',
  version: plugin.version,
  description:
    'Agent skills that turn an existing codebase or a blank slate into design tokens, a visual catalogue, React primitives and component specs.',
  repo: plugin.repository,
  author: plugin.author,
  /** Skill folder names, as the plugin ships them. */
  skillIds: plugin.skills.map((path) => path.split('/').pop() as string),
};

export interface InstallOption {
  id: string;
  label: string;
  note: string;
  steps: { caption?: string; code: string }[];
}

export const install: InstallOption[] = [
  {
    id: 'claude-code',
    label: 'Claude Code',
    note: 'Installs the plugin from its own marketplace. Updates arrive with the plugin.',
    steps: [
      { caption: 'From your terminal', code: 'claude plugin install ds-skills --marketplace deeleman/ds-skills' },
      { caption: 'Or inside a session', code: '/plugin install ds-skills --marketplace deeleman/ds-skills' },
      {
        caption: 'On Claude Code older than 2.1.275, add the marketplace first',
        code: '/plugin marketplace add deeleman/ds-skills\n/plugin install ds-skills@deeleman',
      },
    ],
  },
  {
    id: 'codex',
    label: 'Codex',
    note: 'Adds the marketplace, then the plugin.',
    steps: [{ code: 'codex plugin marketplace add deeleman/ds-skills\ncodex plugin add ds-skills@deeleman' }],
  },
  {
    id: 'any-agent',
    label: 'Any other agent',
    note: 'Copies editable skill files into your project. Install them all: they hand off to each other, and each checks the files it depends on before it starts.',
    steps: [
      { caption: 'Install', code: 'npx skills@latest add deeleman/ds-skills --all' },
      { caption: 'Update later', code: 'npx skills@latest update' },
    ],
  },
];
