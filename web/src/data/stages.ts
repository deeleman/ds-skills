export const stageIds = ['foundations', 'capture', 'generate', 'build', 'evolve'] as const;
export type StageId = (typeof stageIds)[number];

export interface Stage {
  id: StageId;
  /** Step number shown on the home page; the orchestrator has none. */
  step?: number;
  name: string;
  blurb: string;
}

export const stages: Stage[] = [
  {
    id: 'foundations',
    name: 'Run it all',
    blurb: 'One skill that runs the whole sequence for you, with a checkpoint after every step.',
  },
  {
    id: 'capture',
    step: 1,
    name: 'Capture',
    blurb:
      'Gather what you already have, or decide what you want. Existing codebases start with an audit, greenfield products with a brand and an interview.',
  },
  {
    id: 'generate',
    step: 2,
    name: 'Generate',
    blurb: 'Turn the audits into a complete, opinionated token set with light and dark themes and a theme runtime.',
  },
  {
    id: 'build',
    step: 3,
    name: 'Explore & build',
    blurb: 'See every token on one page, tweak them live, and start building UI on token-typed primitives.',
  },
  {
    id: 'evolve',
    step: 4,
    name: 'Evolve',
    blurb: 'Ship token edits as reviewable pull requests and plan new components as specs before writing code.',
  },
];

export const stageById = Object.fromEntries(stages.map((s) => [s.id, s])) as Record<StageId, Stage>;
