# Contributing to ds-skills

This repo ships one plugin, `ds-skills`, made of agent skills for generating design system foundations. Read `GLOSSARY.md` before writing or editing a skill, and use its terms exactly. Architectural decisions live in `docs/adr/`.

## Layout

- `plugins/ds-skills/` is the plugin root, and the only folder users receive. Keep it to skills and the files they need at runtime.
- `plugins/ds-skills/skills/<name>/SKILL.md` is one skill. Its frontmatter `name` must equal the folder name.
- `.claude-plugin/marketplace.json` is the self-hosted marketplace (`deeleman`) that points at the plugin root.
- `docs/skills/<name>.md` is the human-facing page for each skill. `docs/adr/` holds the ADRs.
- `fixtures/` holds sample projects for trying skills by hand: `legacy-react-app` for `/ds-audit` and `/ds-component-spec port`, `no-neutral-app` for the declined-Neutral flow of `/ds-audit` and `/ds-generate`, `greenfield` for the greenfield flow, `brand` for `/ds-branding` and `/ds-voice`, `design-system` (a generated token set) for `/ds-catalogue`, `/ds-components`, `/ds-component-spec` and, in a scratch git repository, `/ds-sync`, and `design-system-js` (the same set in JavaScript) for their JavaScript flow.
- `shared/scripts/` holds the dependency-free scripts skills run (colour maths, palette, contrast, extraction, validation, DTCG emission, the reference graph, token source edits, the Edit Mode server, token diffs and token listing), with tests in `shared/test/`. `shared/references/` holds reference docs several skills read, such as the project context format. `shared/skills.json` lists which shared files each skill ships.
- `evals/` holds the eval suite (`claude plugin eval`) for the skills: cases in `evals/cases/<skill>/<id>/`, golden audits in `evals/fixtures/`. It sits outside the plugin so it never ships (ADR 0005). See `evals/README.md`.
- `scripts/` holds repo tooling. It is never shipped.
- `web/` is the marketing and docs site (Astro, its own `package.json`), deployed to GitHub Pages by the Web workflow. Each skill has a page in `web/src/content/skills/<name>.md`; the build fails when those pages and `plugin.json` disagree. Site changes need no changeset. The Primitive Components are documented in `web/src/content/components/`, with their prop tables in `web/src/data/component-props.ts`: a change to their props updates both. `npm run typecheck` compiles the examples and `npm test` checks the prop names.

## Rules

- When reporting information to the user, be extremely concise and sacrifice grammar for the sake of concision.
- Every skill folder must be listed in `plugins/ds-skills/.claude-plugin/plugin.json` under `skills`, mentioned in `README.md` as `/<name>`, and documented in `docs/skills/<name>.md`. `npm run check` enforces this. It also needs a site page in `web/src/content/skills/<name>.md`, and a change to a skill's behaviour updates that page; `npm run build` in `web/` enforces the page exists.
- After touching either manifest, run `claude plugin validate . --strict`. CI runs it too.
- Never edit the `version` field by hand. Add a changeset with `npm run changeset`; the Release workflow bumps `package.json` and syncs `plugin.json`.
- Scripts shipped inside a skill are zero-dependency `.mjs` files that run on Node 22.18 or later. Write them in `shared/scripts/`, never in a skill's `scripts/` folder: `npm run sync-shared` copies them into each skill that lists them, and CI fails if a copy drifts. Run `npm test` after changing one.
- A shared script that is also a command-line tool guards its entry point with `isMain(import.meta.url)` from `cli.mjs`, not `import.meta.main`, which needs Node 24.
- Code the skills generate into users' projects is React or React Native, written in erasable TypeScript only (no `enum`, no `namespace`). The theme runtime lives in `plugins/ds-skills/skills/ds-generate/assets/`; `npm run typecheck` assembles it, with the components from `ds-components/assets/`, around `fixtures/design-system` and type-checks them (including usage files that must not compile), and `shared/test/theme.test.mjs` checks it resolves tokens exactly as the scripts do.
- Projects whose Code Language is JavaScript get the same runtime and components from `assets/js/` (ADR 0007). Never edit those files: change the TypeScript asset, then run `npm run build:js-assets`. `npm run check` fails when they drift. `npm run typecheck` also checks them, with `jsconfig.json`, around `fixtures/design-system-js`, and the hand-written `assets/js/templates/package.json` and `jsconfig.json` are kept in step with their TypeScript counterparts by hand.
- The token contract (`ds-generate/references/token-contract.md`) is the single source of truth for token names. Change it there first, then the example tokens in `shared/test/fixtures/`.
- Skills never write to a user's project before confirming the target paths.
- A change to the behaviour of `ds-branding`, `ds-generate`, `ds-catalogue`, `ds-components` or `ds-component-spec` adds or updates an eval case, and a fixed `known-gap` case is retagged `e2e`. Run `npm run eval:lint` after editing cases. e2e cases run in CI only (the Evals workflow), because the Bash sandbox will not start where an AWS `credential_process` is configured.
- Project context in users' projects goes in an `AGENTS.md` `## Design System` block, with `CLAUDE.md` importing `@AGENTS.md`. This repo follows the same convention.
