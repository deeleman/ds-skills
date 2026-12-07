---
name: ds-branding
description: Capture a brand's visual identity (brand palette, typography, logo) from brand guides, design files, marketing sites or an interview, and write it to IDENTITY_AUDIT.md for /ds-generate. Use when starting a design system, extracting brand colours and fonts from brand assets or a website, defining a brand for a new product, or when /ds-generate needs an Identity Audit.
---

# Visual identity

Write the **Visual identity** section of the **Identity Audit**: the Brand Palette, the brand's typography and its logo, which `/ds-generate` turns into the Brand Theme. Everything else in a brand guide (imagery, tone, layout, iconography) is out of scope here; voice and tone belong to `/ds-voice`.

Scripts live in this skill's `scripts/` folder and need Node 22.18 or later. The project context format is in [references/project-context.md](references/project-context.md); read it before step 1.

## 1. Gather sources

1. Read the context block in `AGENTS.md`, and `CODE_AUDIT.md` if it exists: its brand candidates and role table show how the brand is used in the product today.
2. Ask the user for every brand source they have, in one question:
   - brand guides and documents (PDF, Markdown, slides)
   - design files: Figma links, read with the Figma tools when they are available
   - marketing sites and landing pages (URLs)
   - the logo: SVG, PNG, JPG or GIF
3. With no sources at all, run the interview in [references/brand-interview.md](references/brand-interview.md) instead of step 2, then continue at step 3.

Done when you have the sources, or the user has said there are none and the interview is complete.

## 2. Extract

Read every source. Take only:

- **Brand Palette:** each brand colour's name as the brand calls it, its exact value, and its usage rules (what it is for, proportions such as "accent under 10%", pairings to avoid). Prefer values stated in a guide over values sampled from a site; for a site, read its CSS for the colours on the logo, primary buttons, headers and hero sections, and ignore colours that only appear in photography.
- **Typography:** each family, the weights in use and what each is for (headlines, body, UI), any tracking or case rules, and the **licence**: where it comes from (Google Fonts, Adobe Fonts, a foundry), and whether the licence covers web, apps or both. An unknown licence is an open question, not an assumption.
- **Logo:** where the files live and which colour versions exist.

When two sources disagree, keep the newer or more authoritative one and record the conflict.

Done when every source has been read and each brand colour and font has a value, a usage and a source.

## 3. Check

1. Check the contrast of the pairings the brand uses or implies (text colour on brand surfaces, logo colour on backgrounds) with `node <this skill>/scripts/contrast.mjs <fg> <bg> --min 4.5`. Record each ratio; a failing pairing is a finding, not something to fix here.
2. Note which brand colours already sit close to a colour in `CODE_AUDIT.md`, and which the product never uses.
3. Show the user the Brand Palette, the typography and the contrast findings, and ask them to confirm or correct them.

Done when the user has confirmed the palette and typography.

## 4. Write

1. Write the section with [references/visual-identity-template.md](references/visual-identity-template.md) into `IDENTITY_AUDIT` from the context block, else `IDENTITY_AUDIT.md` at the workspace root. The file holds two sections, each between its own markers:
   - **File missing:** create it with the `# Identity Audit` title and your section.
   - **File exists:** replace only what sits between the `ds-skills:visual-identity` markers, or append your section when they are absent. Leave the `ds-skills:voice-and-tone` section exactly as it is.
2. Write `IDENTITY_AUDIT` to the context block, as the project context reference describes.
3. Ask whether to capture voice and tone too, while the sources are at hand. If yes and `/ds-voice` is available, run it with the same sources.
4. Name the next step: `/ds-generate` when `CODE_AUDIT.md` or `DESIGN_AUDIT.md` exists; `/ds-audit` for an existing codebase; `/ds-research` for a greenfield product.
