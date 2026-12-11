---
name: ds-catalogue
description: Build or rebuild a visual catalogue of a design system's tokens, a single self-contained HTML page with every colour, contrast pair, scale, type style, shadow, motion and component token in light and dark mode. Use when the user wants to see, review, share or document their design tokens, or after tokens change and the catalogue needs regenerating.
---

# Token catalogue

Build the **catalogue**: one self-contained `index.html` that shows every token of the project visually, in every Theme Mode. A script builds it from the token files, so the same tokens always give the same page; running the skill again after a token change rebuilds it in place.

Scripts live in this skill's `scripts/` folder and need Node 22.18 or later. The project context format is in [references/project-context.md](references/project-context.md); read it before step 1.

## 1. Find the tokens

1. Read the context block in `AGENTS.md`.
2. Find the token set: `TOKENS_PATH` from the context block, else `<DESIGN_SYSTEM_FOLDER>/src/tokens`. The token entry is `index.<ext>`, where `<ext>` is `ts` or `js` by the **Code Language**. Take that from `CODE_LANGUAGE`. When the key is not set, infer it from which entry exists, ask only when both do, and write it to the context block. The entry must export `primitive`, `semantic` and `component`. When neither path key is set or there is no entry, ask the user for the path, offering `<DESIGN_SYSTEM_FOLDER>/src/tokens` as the default.
3. When there are no token files at all, say so and offer to run `/ds-generate` first.
4. Find the Brand Theme: `<DESIGN_SYSTEM_FOLDER>/src/brands/<brand>/index.<ext>`. With more than one brand, ask which to show.
5. Check `node --version` is 22.18 or later. If it is older, tell the user the catalogue needs it and stop.

Done when you have the tokens entry and the Brand Theme entry, both existing files.

## 2. Settle the options

1. **Where:** `CATALOGUE_PATH` from the context block, else propose `<DESIGN_SYSTEM_FOLDER>/tokens-catalogue`. When the folder holds an `index.html` not made by this skill (it lacks `<meta name="generator" content="ds-skills build-catalogue">`), ask before replacing it. A previous catalogue is replaced without asking.
2. **Logo:** every logo file the Identity Audit's Logo table lists, else ask the user for one (SVG, PNG, JPG or GIF), or none. A file from outside the project is copied into `<DESIGN_SYSTEM_FOLDER>/assets/` first, under its own name, so rebuilds work on any checkout. Each is embedded in the page under its file name without extension, which is how the Logo usage guidance places it: the Header logo in the page header and in the App shell, the Footer logo in the page footer and in the App shell.
3. **App shell:** the Identity Audit's App chrome, when it has one, becomes a preview of the app's header, sidebar, body and footer in each Theme Mode the audit recorded, with its logo placements and the Logo usage guidance. Nothing in the audit is filled in: a gap is labelled, a surface the app does not have is left out.
4. **Fonts:** for each Brand Theme family the Identity Audit says comes from Google Fonts, build one Google Fonts stylesheet URL with the weights the tokens use (`https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Fraunces:wght@600;700&display=swap`). Families from anywhere else fall back to their stacks.
5. **Extras:** the Identity Audit (`IDENTITY_AUDIT`, else `IDENTITY_AUDIT.md`) when it exists, so the Voice & tone section appears when the audit has one; and the decisions record, `<DESIGN_SYSTEM_FOLDER>/docs/tokens-decisions.md`, when it exists.

On a first run, confirm the path and logo with the user. On later runs, the previous `index.html` records the options it was built with, as JSON in `<meta name="ds-skills:options">` (`logo`, `fonts`, `identity`, `decisions`, `modes`, `title`): reuse them (its paths are relative to where that build ran: the workspace root for this skill, the Design System Folder for `tokens:catalogue`), add any extra that now exists (an Identity Audit written since), and only ask about what changed.

Done when the output path, logo, fonts and extras are settled.

## 3. Build

1. Validate first: `node <this skill>/scripts/validate.mjs <tokens entry> --brand <brand entry>`. For a single-mode product, add `--modes <mode>` (from `THEME_MODES`) here and to the build command. Errors and failing pairs do not stop the catalogue, which shows them, but tell the user and suggest `/ds-generate` or `tokens:check` to fix them.
2. Build:

   ```sh
   node <this skill>/scripts/build-catalogue.mjs <tokens entry> --brand <brand entry> --out <path> \
     [--modes <modes>] [--logo <file>]... [--fonts "<URL>"] [--identity <IDENTITY_AUDIT.md>] [--decisions <tokens-decisions.md>]
   ```

   `--logo` repeats: pass every logo file from step 2.

Done when `index.html` is written.

## 4. Hand over

1. Write `CATALOGUE_PATH` to the context block, and `CODE_LANGUAGE` when step 1 inferred it, as the project context reference describes.
2. Offer to make rebuilding independent of this skill: copy every `.mjs` file in this skill's `scripts/` into `<DESIGN_SYSTEM_FOLDER>/scripts/tokens/`, replacing older copies there (the scripts import each other, so they must come from the same release), and add a `tokens:catalogue` script with the build command above, its paths relative to the Design System Folder. When older copies were replaced, run `tokens:build` too, so `tokens.css` matches the refreshed scripts, and tell the user what changed in it.
3. Tell the user where the catalogue is and how to open it (it works straight from disk), what it shows, and to run `/ds-catalogue` again (or `tokens:catalogue`) after changing tokens. When the audit has App chrome or Logo usage, say which logo went where, and list every gap the App shell shows (uncaptured values, discarded ones, and logos the guidance names that were not given).
