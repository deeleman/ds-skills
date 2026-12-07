---
name: ds-audit
description: Audit an existing codebase's design values (colours, spacing, radius, border widths, typography, elevation, motion, z-index) and write CODE_AUDIT.md, the input /ds-generate turns into design tokens. Use when formalising the styles of an existing app into a design system, inventorying the colours or spacing a codebase uses, or when /ds-generate needs a Code Audit.
---

# Code Audit

Turn the values an existing codebase actually uses into a consolidated **Code Audit**: every colour, length, font, shadow and timing found, merged where they are near-duplicates, mapped to the token categories `/ds-generate` builds. The audit records what the code *does*, not what it should do; decisions about the future belong to `/ds-generate`.

Scripts live in this skill's `scripts/` folder and need Node 22.18 or later. The project context format is in [references/project-context.md](references/project-context.md); read it before step 1.

## 1. Settle scope and paths

1. Read the context block in `AGENTS.md`.
2. Check `node --version` is 22.18 or later. If it is older, tell the user the audit needs it and stop.
3. Find the code to scan: the app's source folders, every package with UI code in a monorepo. Propose them, and ask the user to confirm or adjust. Leave out generated code, vendored libraries and test fixtures.
4. Confirm where the audit goes: `CODE_AUDIT` from the context block, else `CODE_AUDIT.md` at the workspace root. If the file exists, ask whether to replace it or stop.

Done when the user has confirmed the scan paths and the output path.

## 2. Extract

Run the extractor once per confirmed path, saving each result outside the project (a temporary directory):

```sh
node <this skill>/scripts/extract.mjs <path> > <tmp>/extract-<n>.json
```

It reports colours (every spelling merged, with the properties and config keys they sit under), near-duplicate colour clusters, CSS custom properties and Sass variables, every length, font, shadow, duration, easing, z-index and opacity, Tailwind classes, and platform hints. Merge the results of several paths by adding counts.

The extractor sees literals only. Read these yourself as well:

- Theme files, token files and the Tailwind config: the intent behind the values (`danger`, `brand-dark`, `--text-muted`).
- The top locations of each colour used more than once, until you can tell its **role**: page background, card surface, primary text, muted text, border, focus ring, hover or pressed state, status (error, warning, success, info), category (tags, avatars, charts), overlay or scrim.

Done when every colour used more than once has a role, and every theme or token file found has been read.

## 3. Consolidate

Work category by category, in the order of the template. For each value, decide **keep**, **merge** into a near-identical value (name the survivor), or **drop** a one-off, and give the reason. The `colorClusters` are merge candidates, not verdicts: two shades that serve different roles (a colour and its hover state) both stay.

- **Colour:** group surviving colours into families by hue (one neutral family plus hues), then list them again by role. Note values that look like the brand's (most used non-neutral, named `brand` or `primary`), but leave the Brand Palette to `/ds-branding`.
- **Lengths:** detect the grid (4px or 8px base) and flag off-grid values. Pair font sizes with their line heights where the code pairs them.
- **Elevation:** list shadows from smallest to largest, with React Native `elevation` values beside them.
- **Motion:** pair durations with the easings used alongside them.

Done when every extracted value is kept, merged or dropped with a reason.

## 4. Confirm platforms

Report what the code suggests: React DOM files, React Native files, Expo or Next.js, and the Form Factors the layouts imply (breakpoints, tablet layouts, touch targets). Then ask the Target Platforms and Form Factors question round described in the project context reference.

Done when the user has confirmed both.

## 5. Write

1. Write the audit with [references/code-audit-template.md](references/code-audit-template.md), filling every section. A category the code does not use gets "None found" and a line on what that means for `/ds-generate`.
2. Write `CODE_AUDIT`, `TARGET_PLATFORMS` and `FORM_FACTORS` to the context block, as the project context reference describes.
3. Summarise for the user: counts per category before and after consolidation, the biggest inconsistencies, and the open questions. Then name the next step: `/ds-branding` when there is no `IDENTITY_AUDIT.md`, otherwise `/ds-generate`.
