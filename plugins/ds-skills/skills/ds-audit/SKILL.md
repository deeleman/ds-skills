---
name: ds-audit
description: Audit an existing codebase's design values (colours, spacing, radius, border widths, typography, elevation, motion, z-index) and write CODE_AUDIT.md, the input /ds-generate turns into design tokens. Use when formalising the styles of an existing app into a design system, inventorying the colours or spacing a codebase uses, or when /ds-generate needs a Code Audit.
---

# Code Audit

Turn the values an existing codebase actually uses into a consolidated **Code Audit**: every colour, length, font, shadow and timing found, mapped to the token categories `/ds-generate` builds. The audit is an **inventory**: it records what the code does, merging only true duplicates. Choosing scales and fixing inconsistencies belong to `/ds-generate`.

Scripts live in this skill's `scripts/` folder and need Node 22.18 or later. The project context format is in [references/project-context.md](references/project-context.md); read it before step 1.

## 1. Settle scope and paths

1. Read the context block in `AGENTS.md`.
2. Check `node --version` is 22.18 or later. If it is older, tell the user the audit needs it and stop.
3. Find what to scan: the app's source folders, every package with UI code in a monorepo, and style configuration files that sit outside them (`tailwind.config.js`, theme files, token JSON). Propose the list, and ask the user to confirm or adjust. Leave out generated code, vendored libraries and test fixtures.
4. Confirm where the audit goes: `CODE_AUDIT` from the context block, else `CODE_AUDIT.md` at the workspace root. If the file exists, ask whether to replace it or stop.

Done when the user has confirmed the scan paths and the output path.

## 2. Extract

From the workspace root, run the extractor once with every confirmed path, saving the result outside the project (a temporary directory):

```sh
node <this skill>/scripts/extract.mjs <path> [<path> …] > <tmp>/extract.json
```

The comment at the top of `extract.mjs` documents the output and its counting conventions; read it before interpreting counts. In short: a colour's `uses` is the number to report, including uses through the variables and theme keys that hold it. `references` on a variable counts the code that uses it; 0 means it is **dead**, unless the variable is marked `implicit` (Tailwind applies it by itself).

The extractor sees literals only. Fill the gaps yourself:

- **Theme and token files, and the Tailwind config:** read them for the intent behind the values (`danger`, `brand-dark`, `--text-muted`).
- **Tailwind classes:** resolve each utility in `classNames` against the project's Tailwind config, falling back to Tailwind's defaults for the installed major version. Add the resolved values to their categories, marking defaults "(Tailwind default)". Plain CSS classes in the list are not values.
- **Roles:** read the top locations of each colour with at least one use (for colours used through a variable, the variable's references) until you can tell its role. Use the role names in the template (page background, surface, text primary, border, status error, overlay, and so on).
- **Status colours:** the extractor's `statusHints` lists each colour whose property or variable name mentions a feedback role (error, warning, success, info), with its names and locations. Those are candidates. Confirm each role from its locations: alerts, toasts, form errors, badges, and the text or background they sit on. Then look for status colours the names missed, by reading the top locations of colours used on those components. For each role, record the solid fill, the pale background, the text, the border, and the text on the solid fill, with the Hue each borrows from and every other candidate with its uses.

Done when every colour with a use has a role, every Tailwind utility is resolved or noted as unresolved, and every theme or token file has been read.

## 3. Consolidate

Work category by category, in the order of the template, applying these rules to every value:

- **Keep** every value the code uses, however often. A value used once is still an inventory entry.
- **Merge** only duplicates: colours in one `colorClusters` entry that serve the same role, and lengths at most 1px apart used for the same purpose. Name the survivor (the most used) and the reason. Two values that serve different roles stay apart, even when close: a colour and its hover state, a 12px gap and a 13px font size.
- **Flag**, never move, values off the grid (the 4px or 8px base the lengths mostly follow).
- **Drop** only dead definitions: variables and theme keys with no references, no uses and no `implicit` mark. List them under "Existing tokens and variables", marked dead.

For colours specifically:

- **Family:** take each colour's `family` from the extractor. **Neutral** colours form the neutral family; **hue** colours group into hue families by `oklch.h`; a **tint** (a pale colour that is not grey: a cream surface, a status background) joins the hue family nearest its hue, marked "tint" in Notes. Tints are surfaces, never the colour a family is named after. Role evidence overrides the hint: a pale colour used as a status background joins its status hue, and one used for body text or borders alongside the greys is neutral; say so in Notes.
- **Neutral seed:** take `neutralSeed` from the extractor: the most used grey that can seed the Neutral. White, black and translucent colours cannot. When it is null, the code has no grey to build a Neutral from: write "None found" in the template's Neutral section, so `/ds-generate` asks the user whether to add one. Role evidence still wins here: a pale colour you moved into the neutral family can seed it.
- **Status colours:** the primary of each role is the colour used most in that role's locations. Other candidates go in the Status colours table, and each clash is also an Inconsistency. A role with no colour gets `None found` in its slots, the nearest candidate and an open question in Notes; never invent a value. A status colour stays in the families and role tables too: this is a second view, not a move.
- **Shadow colours** (the translucent blacks inside shadows) belong to Elevation, and scrims to the Overlay role, not to the families.
- **Brand candidates:** note colours that look like the brand's (the most used non-neutral, named `brand` or `primary`, and much-used tints such as a cream surface), but leave the Brand Palette to `/ds-branding`.

For lengths, pair font sizes with their line heights where the code pairs them; list shadows from smallest to largest with React Native shadow parts and `elevation` beside them; pair durations with the easings used alongside them.

Done when every extracted value is kept, merged, flagged or dropped by these rules, with merges and drops carrying a reason.

## 4. Confirm platforms

Report what the code suggests: React DOM files, React Native files, Expo or Next.js, and the Form Factors the layouts imply (breakpoints, tablet layouts, touch targets). Then ask the Target Platforms and Form Factors question round described in the project context reference.

Done when the user has confirmed both.

## 5. Write

1. Write the audit with [references/code-audit-template.md](references/code-audit-template.md), filling every section. A category the code does not use gets "None found" and a line on what that means for `/ds-generate`.
2. Write `CODE_AUDIT`, `TARGET_PLATFORMS` and `FORM_FACTORS` to the context block, as the project context reference describes.
3. Summarise for the user: per category, the distinct values extracted and the distinct values kept; the status colours found per role (or `none` for each missing role); the dead definitions; the biggest inconsistencies; and the open questions. Then name the next step: `/ds-branding` when there is no Identity Audit, otherwise `/ds-generate`.
