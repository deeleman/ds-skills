# `ds-skills` | Design System skills for Claude, Codex et al

https://github.com/user-attachments/assets/e4c0ac06-aa1c-4249-a257-e1096140dd81

Agent skills that take a product from scattered visual decisions, or none at all, to an opinionated set of design tokens, a visual catalogue, React primitives and component specs. They target Claude Code first and work in any agent that reads `SKILL.md`.

Read the guide, with a page for every skill, at **[ds-skills.uiux.es/ds-skills](https://ds-skills.uiux.es/ds-skills/)**.

The kit covers both starting points:

- **Existing codebase.** Audit the values already in use, read the brand, then formalise everything into tokens.
- **Greenfield.** Read the brand (or describe it), answer a short design interview, then generate tokens from scratch.

![Flowchart: an existing codebase runs /ds-audit then /ds-branding; greenfield runs /ds-branding then /ds-research. Both lead to /ds-generate, which feeds /ds-catalogue and /ds-components. /ds-voice optionally follows /ds-branding. /ds-generate also feeds /ds-component-spec, one spec per component. /ds-foundations runs everything up to the catalogue and components. Edits made in the catalogue's Edit Mode are committed by /ds-sync.](docs/assets/ds_skills_flowchart.png)

`/ds-foundations` runs the whole sequence with a checkpoint between steps. Every step also works on its own.

## Skills

Run `/ds-foundations` for the whole sequence, or any skill on its own:

| Skill | What it does | Status |
| --- | --- | --- |
| `/ds-audit` | Scans an existing codebase for colours, spacing, radius, borders, typography, elevation and motion, and writes `CODE_AUDIT.md`. | [Available](docs/skills/ds-audit.md) |
| `/ds-branding` | Reads brand guides, design files and marketing sites (or interviews you when there are none) and writes the visual identity section of `IDENTITY_AUDIT.md`. | [Available](docs/skills/ds-branding.md) |
| `/ds-research` | Interviews you about palette, density, shape, depth, motion and type for a greenfield product, and writes `DESIGN_AUDIT.md`. | [Available](docs/skills/ds-research.md) |
| `/ds-generate` | Turns the audits into primitive, semantic and component tokens in TypeScript or JavaScript, with light and dark themes, React and React Native theme bindings and DTCG JSON. | [Available](docs/skills/ds-generate.md) |
| `/ds-catalogue` | Builds a self-contained HTML catalogue of every token, and serves it in Edit Mode to change tokens from the page, with each edit's impact and contrast checks. | [Available](docs/skills/ds-catalogue.md) |
| `/ds-components` | Generates `Box`, `Text`, `TextInput`, `Row`, `Column` and `Flex` for React and React Native. | [Available](docs/skills/ds-components.md) |
| `/ds-component-spec` | Writes and edits Component Specs: one Markdown contract per component (API, anatomy, accessibility, design tokens, examples), for an agent to build from and your team to review. Ports legacy components with `/ds-component-spec port`. Never invents tokens or ARIA roles. | [Available](docs/skills/ds-component-spec.md) |
| `/ds-sync` | Commits token changes, pushes them and opens a pull request with before and after tables of every changed token, Dependent Token and contrast pair. | [Available](docs/skills/ds-sync.md) |
| `/ds-voice` | Captures voice, tone per moment and copywriting rules from guides, sites and product copy (or an interview), and writes the voice and tone section of `IDENTITY_AUDIT.md`. | [Available](docs/skills/ds-voice.md) |
| `/ds-foundations` | Runs the full sequence for either starting point, with a checkpoint between steps, and resumes where it stopped. | [Available](docs/skills/ds-foundations.md) |

## Install

### Claude Code

```sh
claude plugin install ds-skills --marketplace deeleman/ds-skills
```

Or, inside a session:

```
/plugin install ds-skills --marketplace deeleman/ds-skills
```

On Claude Code versions older than 2.1.275, add the marketplace first, then install from it:

```
/plugin marketplace add deeleman/ds-skills
/plugin install ds-skills@deeleman
```

### Codex

```sh
codex plugin marketplace add deeleman/ds-skills
codex plugin add ds-skills@deeleman
```

### Any other agent

This copies editable skill files into your project. Install every skill: they hand off to each other, and each one checks that the files it depends on exist before it starts.

```sh
npx skills@latest add deeleman/ds-skills --all
```

Update later with:

```sh
npx skills@latest update
```

## Requirements

The skills run small, dependency-free scripts that need **Node 22.18 or later**.

## License

[MIT](./LICENSE)
