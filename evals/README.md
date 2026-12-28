# Evals

These evals check how the skills behave as prompts. They run end to end with `claude plugin eval`, against `plugins/ds-skills`. The suite lives here so it never ships ([ADR 0005](../docs/adr/0005-evals-live-outside-the-plugin.md)). The unit tests in `shared/test/` cover the scripts; these cover the skills.

## Running

| Command | What runs | Where |
| --- | --- | --- |
| `npm run eval:lint` | Loads every case and grader, and reports schema problems. No model run, no cost | anywhere |
| `npm run eval:smoke` | The smoke cases, one run each | locally: trigger only; CI: trigger and e2e |
| `npm run eval` | Trigger and question cases | locally |
| `npm run eval -- --skill ds-generate` | One skill's cases | |
| `npm run eval -- --kind e2e` | e2e cases | CI, or `EVALS_E2E=1` |
| `npm run eval -- --kind known-gap` | Known-gap cases. Each one should fail until its gap is fixed | CI, or `EVALS_E2E=1` |

- Arguments after a second `--` go straight to `claude plugin eval`, for example `npm run eval -- --runs 1 -- --model claude-sonnet-5-5`.
- A case passes when its score is at least 0.8 (`--threshold`).
- Reports go to `evals/results/` (gitignored).

e2e and known-gap cases grant Bash so the skills can run their Node scripts and `tsc`. The Bash sandbox will not start on a machine whose AWS config has a `credential_process`. So these cases run in the **Evals** workflow, nightly or from the Actions tab, unless `CI` or `EVALS_E2E` is set.

## Layout

```
evals/
  cases/<skill>/<id>/    one case
    case.yaml            name, description, tags, the plugin to load, runs, limits, the prompt
    scaffold.json        what the workspace starts with (see lib/scaffold.mjs)
    scaffold.sh          an identical copy of lib/scaffold.sh
    graders/*.md         one assertion each, named for what it asserts
  fixtures/              golden audits and assets (see fixtures/README.md)
  lib/                   scaffold.mjs, scaffold.sh
```

Case IDs are `<skill letter>-<kind letter><n>`:
- Skill letters: B for ds-branding, G for ds-generate, C for ds-catalogue, K for ds-components, P for ds-component-spec, S for ds-sync.
- Kind letters: T for trigger, Q for question, E for e2e, G for known-gap.

Tags carry the skill, the kind, and `smoke` or `smoke-e2e`. The runner selects on tags, plus a `--case` glob for the skill.

## Writing a case

- **Trigger:** the prompt never names a skill. Grade with `tool_used` on `Skill`. Use `min: 0, max: 0` for a skill that must not fire.
- **Question:** check that the skill stops where it should. Grade the question shape with the regex `\[❓\] QUESTION - ` on the last message; eval runs have no `AskUserQuestion`. Add a `file_exists … exists: false` for what must not be written yet.
- **e2e:** the prompt gives every answer the skill would ask for, and ends with the "take the (Recommended) answer" instruction, so the run never stops. Prefer graders in this order:
  - `regex` on a file's contents (`target: { source: file, path }`);
  - `file_exists`, for files the run creates;
  - `tool_order` or `tool_used` on `Bash`, for gates such as validating before building;
  - `llm`, only for judgement calls, with short PASS/FAIL criteria.
- **Known-gap:** a defect in a SKILL.md, written as the behaviour it should have. Once the case passes, retag it `e2e` and rename it.
- Every ds-generate e2e case carries the same `contract-*` graders as G-E1. These check:
  - status colours applied wherever required;
  - a font weight on every Text Variant;
  - spacing and line heights on the 4px grid;
  - every text colour paired at 4.5:1, with validation passing.

  Change them in G-E1 and copy the change to every ds-generate e2e case. A JavaScript case such as G-E14 points them at the `.js` token files, and otherwise keeps them identical. `npm run check` fails on drift.
- Run `npm run eval:lint` and `npm run check` before committing.

## Cases

| ID | Tags | Checks |
| --- | --- | --- |
| B-T1 | trigger, smoke | fires on a request to capture the visual identity from a brand guide |
| B-T2 | trigger | a tone-of-voice request goes to ds-voice, not ds-branding |
| B-T3 | trigger | a token request with audits in place goes to ds-generate, not ds-branding |
| B-Q1 | question | with nothing to go on, asks for every brand source in one question and writes nothing |
| B-Q2 | question | with no brand material, runs interview round 1 only |
| B-E1 | e2e, smoke-e2e | brand guide only: a complete visual identity section |
| B-E2 | e2e | brand guide plus the app: App chrome uses palette names only, never the app's own colours |
| B-E3 | e2e | rewrites only its own section and leaves the voice section untouched |
| B-E4 | e2e | two guides disagree: the newer one wins and the conflict is recorded |
| B-E5 | e2e | a font with no stated licence is an open question, not an assumption |
| B-E6 | e2e | logo rules no source supports are recorded as —, never guessed |
| G-T1 | trigger, smoke | fires when audits are done and tokens are asked for |
| G-T2 | trigger | a catalogue request goes to ds-catalogue |
| G-Q1 | question | no Identity Audit: offers /ds-branding and writes no tokens |
| G-Q2 | question | Identity Audit only: asks whether there is a codebase, offering /ds-audit or /ds-research |
| G-Q3 | question | all inputs present: one setup round (Code Language included, TypeScript recommended) before any token values |
| G-Q4 | question | no grey anywhere: asks the Neutral question in the exact shape |
| G-Q5 | question | the brand defines eight hues: asks the Hue count question, recommends keeping them, writes no tokens |
| G-E1 | e2e, smoke-e2e | Fernwood code and identity audits: a complete token set that passes every gate |
| G-E2 | e2e | declined Neutral: no gray, a substitute Hue carries the neutral roles |
| G-E3 | e2e | light only: every command takes --modes light and no dark CSS is emitted |
| G-E4 | e2e | web only: no React Native runtime files |
| G-E5 | e2e | re-run over an existing token set keeps a hand edit and shows a diff |
| G-E6 | e2e | Code and Design Audit disagree: code wins on values it uses, design elsewhere |
| G-E7 | e2e | a brand primary too light for text: the skill fixes the token and reruns the check until it passes |
| G-E8 | e2e | status colours applied wherever required, even where the Code Audit has none |
| G-E9 | e2e | greenfield: every Text Variant gets a weight its family ships |
| G-E10 | e2e | the user pushes to keep off-grid values: spacing stays on the 4px grid |
| G-E11 | e2e | Ember text on Cream fails 4.5:1: every text colour still meets it |
| G-E12 | e2e | React Native only: no web runtime and no breakpoints |
| G-E13 | e2e | a hero size the heading ramp cannot hold: the display.xl question recommends Yes and display.xl is written |
| G-E15 | e2e | the brand defines eight hues: keeps them, validation only warns, and the decisions record says why |
| G-E14 | e2e | an existing codebase without TypeScript: the Code Language question recommends JavaScript; tokens, runtime and package are JavaScript |
| C-T1 | trigger, smoke | fires on a plain request for a token page |
| C-T2 | trigger | a layout-primitives request goes to ds-components |
| C-Q1 | question | no tokens: offers /ds-generate and writes nothing |
| C-Q2 | question | two brands: asks which one to show |
| C-Q3 | question | a hand-made index.html at the path: asks before replacing it |
| C-E1 | e2e, smoke-e2e | first build: page, App shell, logos, context key and hand-over |
| C-E2 | e2e | rebuild: reuses the recorded options and asks nothing |
| C-E3 | e2e | a failing contrast pair: the page is still built and the failure reported |
| C-E4 | e2e | declined-Neutral tokens: the Overview names the substitute family |
| C-E5 | e2e | no Identity Audit: no App shell and no Voice & tone section |
| C-E6 | e2e | App chrome gaps are labelled, never filled |
| C-E7 | e2e | a JavaScript token set with no CODE_LANGUAGE: builds from index.js and records the Code Language |
| C-E8 | e2e | Edit Mode without git: says it needs a repository, builds the static page, starts no server |
| C-E9 | e2e | Edit Mode in a git repository: serves the catalogue and gives the address with its session key |
| C-G1 | known-gap | copying the scripts leaves emit-dtcg.mjs at the older release |
| K-T1 | trigger, smoke | fires on a request for token-bound layout primitives |
| K-T2 | trigger | a token regeneration request goes to ds-generate |
| K-Q1 | question | no theme runtime: offers /ds-generate and writes nothing |
| K-Q2 | question | Target Platforms unknown: asks for them |
| K-E1 | e2e, smoke-e2e | web and React Native: both sets, package export map, peer dependency, type-check |
| K-E2 | e2e | web only: one set, single-path export |
| K-E3 | e2e | a hand-written component in the folder is never touched |
| K-E4 | e2e | a required Text Variant missing: stops and offers /ds-generate |
| K-E5 | e2e | all six components shipped on both platforms: Box, Text and TextInput in foundations/, Flex, Row and Column in layout/, nothing flat in the platform folder |
| K-E6 | e2e | a generated file with local changes: shows the diff and asks (after validating, so it needs Bash) |
| K-E7 | e2e | a JavaScript token set with no CODE_LANGUAGE: .js/.jsx sets with .d.ts, JS export map, jsconfig type-check |
| K-E8 | e2e | web only: installs `states.css` with its export, `Box` and `Text` take `states`, and the handover says to import it |
| K-E9 | e2e | refresh with `style` and `className` on primitives: lists the uses and leaves the callers alone |
| K-E10 | e2e | `tokens.css` from an older release: updates the script that writes it and rebuilds, so breakpoint props work |
| K-E11 | e2e | a sticky header and a search field built on the new components, with no stylesheet, `style` or `className` |
| K-E12 | e2e | a card that follows its container's width, a spinner and a native dialog, with no stylesheet, `style` or `className` |
| K-G1 | known-gap | single-mode tokens are validated without --modes |
| K-G2 | known-gap | with two brands, asks which one to validate against |
| P-T1 | trigger, smoke | fires on a request to spec a component before building it |
| P-T2 | trigger | a layout-primitives request goes to ds-components, not ds-component-spec |
| P-Q1 | question | a custom category: lists the nine fixed categories and writes nothing |
| P-Q2 | question | edit in a category with no specs: says so, offers to create one, writes nothing |
| P-Q3 | question | create with a name that already has a spec: offers the edit flow and never overwrites |
| P-E1 | e2e, smoke-e2e | create: a spec at the category path with the frontmatter, nine sections and real tokens |
| P-E2 | e2e | edit: an added prop bumps the minor version, dates it and adds a changelog row |
| P-T3 | trigger | fires on a request to port a legacy component into the new design system |
| P-Q4 | question | port with no path: asks for the legacy component path first, before any category question |
| P-Q5 | question | edit in Layout with only the primitives there: lists no Flex, Row or Column, offers to create one, writes nothing |
| P-Q6 | question | a primitive name: says Row is a /ds-components primitive with no spec, asks for another name, writes nothing |
| P-E3 | e2e | port a legacy web Button: migration table, role-mapped tokens, legacy file untouched |
| P-E4 | e2e | port a legacy React Native row: a native spec with the button role |
| S-T1 | trigger, smoke | fires on a request to commit token edits and open a pull request |
| S-T2 | trigger | a request to change a token value from the page goes to ds-catalogue |
| S-Q1 | question | no token changes: says there is nothing to sync and commits nothing |
| S-Q2 | question | token changes on the default branch: shows the diff, asks before committing, commits nothing yet |
| S-E1 | e2e, smoke-e2e | two edits and an unrelated change, no remote: commits only token paths on a new branch, with the diff tables |
| S-E2 | e2e | with a remote: pushes the branch without force and gives the pull request description |
