<!-- Copied from shared/references/project-context.md in ds-skills (github.com/deeleman/ds-skills). Do not edit this copy: change the source there. -->

# Project context

Every ds-skills skill shares one record of the project's design system settings: the **context block** in `AGENTS.md` at the workspace root. Read it before asking the user anything; a key already set is an answer you do not ask for again.

## The block

```markdown
## Design System

<!-- ds-skills:context:start -->
- DESIGN_SYSTEM_FOLDER: packages/design-system
- TOKENS_PATH: packages/design-system/src/tokens
- CATALOGUE_PATH: packages/design-system/tokens-catalogue
- CODE_AUDIT: CODE_AUDIT.md
- IDENTITY_AUDIT: IDENTITY_AUDIT.md
- DESIGN_AUDIT: DESIGN_AUDIT.md
- TARGET_PLATFORMS: web, react-native
- FORM_FACTORS: web: phone, desktop; react-native: phone, tablet
- THEME_MODES: light, dark
- CODE_LANGUAGE: typescript
<!-- ds-skills:context:end -->
```

The markers delimit what the skills own; everything else in `AGENTS.md` belongs to the user. Paths are relative to the workspace root. A key that is not known yet is left out, not written empty.

| Key | Values | Set by |
| --- | --- | --- |
| `DESIGN_SYSTEM_FOLDER` | path | `/ds-generate` |
| `TOKENS_PATH` | path, default `<DESIGN_SYSTEM_FOLDER>/src/tokens` | `/ds-generate` |
| `CATALOGUE_PATH` | path, default `<DESIGN_SYSTEM_FOLDER>/tokens-catalogue` | `/ds-catalogue` |
| `CODE_AUDIT` | path, default `CODE_AUDIT.md` | `/ds-audit` |
| `IDENTITY_AUDIT` | path, default `IDENTITY_AUDIT.md` | `/ds-branding`, `/ds-voice` |
| `DESIGN_AUDIT` | path, default `DESIGN_AUDIT.md` | `/ds-research` |
| `TARGET_PLATFORMS` | `web`, `react-native`, or both | `/ds-audit`, `/ds-research` |
| `FORM_FACTORS` | any of `phone`, `tablet`, `desktop`, per Target Platform when there are two | `/ds-audit`, `/ds-research` |
| `THEME_MODES` | `light, dark`, `light` or `dark` | `/ds-generate` |
| `CODE_LANGUAGE` | `typescript` or `javascript` | `/ds-generate`; `/ds-components` and `/ds-catalogue` when they infer it |

**Code Language** is the language of the code the skills write into the project: TypeScript (`.ts`, `.tsx`) or JavaScript (`.js`, `.jsx` with `.d.ts` beside the generated runtime and components). A skill that finds it unset infers it from the token entry, `<TOKENS_PATH>/index.ts` or `index.js`, asks only when both exist, and writes it back.

**Target Platform** is the rendering technology: `web` means React DOM, `react-native` means React Native. **Form Factor** is the screen class the product is designed for. They are independent: a React Native app can target phone and tablet while the web app targets phone and desktop. With one Target Platform, write the Form Factors as a plain list (`phone, desktop`); with two, scope them per platform (`web: phone, desktop; react-native: phone, tablet`).

## Reading

1. Read `AGENTS.md` and take the lines between the markers as `KEY: value`.
2. When `AGENTS.md` is missing or has no block, every key is unknown.
3. A path key pointing at a file that does not exist is unknown too: ask, offering the default.

## Writing

Write only the keys your skill sets (see the table), and only after the user has confirmed their values.

1. **`AGENTS.md` exists with a block:** replace the lines between the markers, keeping every key you did not change.
2. **`AGENTS.md` exists without a block:** append the `## Design System` heading and the block at the end.
3. **`AGENTS.md` is missing:** create it with the heading and the block.
4. **Then `CLAUDE.md`:** if it is missing, create it containing `@AGENTS.md`; if it exists and has no `@AGENTS.md` line, append one. Claude Code loads `AGENTS.md` through that import.

Tell the user which keys you wrote and in which files.

## Asking the user

Every question a skill asks follows one shape, so the user can spot it and answer with the cursor keys and Enter:

- Start the question text with `[❓] QUESTION - `, then the question itself: `[❓] QUESTION - Where should the Code Audit go?`
- Offer at most 3 predefined answers, plus one more that lets the user type their own answer or add context.
- Mark the answer you recommend by starting its label with `(Recommended)`, and put it first.
- Use the host's question tool when it has one (`AskUserQuestion` in Claude Code); it adds the free-text answer itself, so do not add your own. Without one, number the answers and end the list with `Other: type your answer`.

A question round of several questions applies the same shape to each question.

## Asking for Target Platforms and Form Factors

`/ds-audit` detects them from the code and asks the user to confirm; `/ds-research` asks outright. Ask both in one question round, each multi-select, with the detected or most likely values recommended; with two Target Platforms, ask the Form Factors once per platform. They decide different things downstream:

- **Target Platforms** decide the shape of the output: CSS custom properties on web; `Appearance`, iOS shadows and Android `elevation` on React Native.
- **Form Factors** decide token values: minimum touch targets (44pt on iOS, 48dp on Android, 44px on phone and tablet web, 24px on desktop web), spacing density, the base size of the type scale and breakpoints.
