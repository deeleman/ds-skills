---
name: ds-generate
description: Generate a complete, opinionated design token set (primitive, semantic and component tokens in TypeScript, light and dark themes, CSS variables, DTCG JSON, React and React Native theme bindings) from the Code, Design and Identity Audits. Use when creating or regenerating design tokens or a theme, turning audits into a design system's foundations, or adding dark mode to a token set.
---

# Generate tokens

Turn the audits into the project's **Foundations**: a three-tier token set that follows the [token contract](references/token-contract.md), a Brand Theme, the theme runtime for React and React Native, and the generated CSS and DTCG files. The contract fixes every name; this skill chooses values, one **dimension** at a time, with the user.

Scripts live in this skill's `scripts/` folder and need Node 22.18 or later. The project context format is in [references/project-context.md](references/project-context.md); read it, and the token contract, before step 1.

## 1. Check the inputs

1. Read the context block in `AGENTS.md`.
2. Find the audits: the Identity Audit (`IDENTITY_AUDIT`, else `IDENTITY_AUDIT.md`), and the Code Audit or the Design Audit (`CODE_AUDIT` / `DESIGN_AUDIT`, else the default names).
   - **No Identity Audit:** offer to run `/ds-branding` first.
   - **Neither a Code nor a Design Audit:** ask whether there is an existing codebase. Offer `/ds-audit` if yes, `/ds-research` if no.
   Continue once the Identity Audit and one of the other two exist. Read all of them in full.
3. Check `node --version` is 22.18 or later. If it is older, tell the user generation needs it and stop.

Done when the Identity Audit and a Code or Design Audit have been read.

## 2. Settle the setup

Ask in one round, recommending from the audits and the context block. Every path below except the Design System Folder itself is relative to the Design System Folder.

1. **Design System Folder** (`DESIGN_SYSTEM_FOLDER`): where the design system lives, relative to the workspace root, such as `packages/design-system` in a monorepo or `src/design-system` in a single app.
2. **Tokens path** (`TOKENS_PATH`): default `<Design System Folder>/src/tokens`.
3. **Brand name**: the folder name of the Brand Theme, in kebab-case.
4. **Theme Modes**: both, with dark derived by the Reversed Palette, or a single mode, light or dark. Recommend from the Design Audit's dark mode preference; without one, recommend both. With a single mode, semantic and component tokens resolve to that mode only.
5. **Package:** when the Design System Folder has no `package.json`, offer to scaffold one from [assets/templates/package.json](assets/templates/package.json) and [assets/templates/tsconfig.json](assets/templates/tsconfig.json), named `@<scope>/design-system` after the root package's scope, else `<root package name>-design-system`. When it has one, offer to add the `tokens:build` and `tokens:check` scripts, and `@types/react` and `typescript` as dev dependencies when missing.
6. **Decisions record:** write `docs/tokens-decisions.md` (recommended), or skip it.

When token files already exist at the tokens path, this is a **re-run**: read them, treat them as a third input next to the audits, and in step 3 propose changes against them.

Done when the user has answered every question.

## 3. Propose, one dimension at a time

Work through [references/dimensions.md](references/dimensions.md) in order. For each dimension, show one proposal: the token table, how the audit's values map onto it, and its decisions with your reasoning. The user accepts it, or changes specific items; apply the changes and show the result before moving on. On a re-run, show a diff against the existing tokens instead: only what would change, and why. Values the user edited by hand are kept unless they ask otherwise.

Choose semantic colours by contrast, checking every pair the contract lists in both modes before proposing them, as [references/dimensions.md](references/dimensions.md) describes. Once semantic colours are accepted, write the colour token files as a draft and run `validate.mjs` on them, so later dimensions build on a set that already passes.

Done when every dimension, component tokens included, has a proposal the user accepted.

## 4. Write

1. **Tokens:** the files the contract lists, under the tokens path, holding the accepted values and nothing else.
2. **Brand Theme:** `src/brands/<brand>/index.ts` in the Design System Folder.
3. **Runtime:** copy every file in [assets/theme/](assets/theme/) to `<Design System Folder>/src/theme/`. Then write `index.ts` and `index.native.ts` there from [assets/templates/](assets/templates/), filling the placeholders: import paths relative to `src/theme/` with their `.ts` extensions, and the Theme Modes as string literals. Leave out `index.native.ts` and `native.ts` when React Native is not a Target Platform; leave out `web.ts` and `css.ts` when web is not.
4. **Scripts:** copy `cli.mjs`, `color.mjs`, `palette.mjs`, `tokens.mjs`, `validate.mjs`, `emit-css.mjs` and `emit-dtcg.mjs` from this skill's `scripts/` to `<Design System Folder>/scripts/tokens/`, so the project can rebuild and check tokens without the skill.
5. **Package:** scaffold or update `package.json` as agreed in step 2. The scripts, run from the Design System Folder:
   - `tokens:build`: `node scripts/tokens/emit-css.mjs <tokens>/index.ts --brand src/brands/<brand>/index.ts --out src/theme/tokens.css && node scripts/tokens/emit-dtcg.mjs <tokens>/index.ts --brand src/brands/<brand>/index.ts --out dtcg`
   - `tokens:check`: `node scripts/tokens/validate.mjs <tokens>/index.ts --brand src/brands/<brand>/index.ts`

   Add `--modes <mode>` to all three commands for a single-mode product.

Done when every file is written.

## 5. Validate and build

1. Run the `tokens:check` command. Every error and failing pair blocks: fix the token, tell the user what changed and why, and run it again until it passes. Show the Overrides it lists and confirm each is intended.
2. Run the `tokens:build` command to write `src/theme/tokens.css` and the `dtcg/` files.
3. When the project has TypeScript, type-check the Design System Folder (`npx tsc --noEmit -p <Design System Folder>`), and fix what fails in the generated files.

Done when validation passes with no errors or failing pairs, both builds succeed, and the type check (where available) is clean.

## 6. Record and hand over

1. Write the decisions record with [references/decisions-template.md](references/decisions-template.md), unless the user skipped it: every dimension's tokens, Overrides and decisions, with what was rejected.
2. Write `DESIGN_SYSTEM_FOLDER`, `TOKENS_PATH` and `THEME_MODES` to the context block, as the project context reference describes.
3. Summarise: token counts per tier and per dimension, the Overrides, anything deferred, and how to use the theme:
   - **Web:** import `src/theme/tokens.css` once, create a controller with `createWebThemeController()`, inline `themeScript()` in `<head>` to avoid a flash, wrap the app in `<ThemeProvider controller={…}>`, and style with `var(--…)` or `cssVar("bg.neutral.default")`.
   - **React Native:** create a controller with `createNativeThemeController()`, wrap the app in `<ThemeProvider controller={…}>`, and read values with `useTheme()`.
   - **After editing tokens by hand:** run `tokens:check` and `tokens:build`.
4. Name the next steps: `/ds-catalogue` for a visual catalogue, `/ds-components` for primitive components.
