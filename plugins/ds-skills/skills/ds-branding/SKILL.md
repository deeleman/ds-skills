---
name: ds-branding
description: Capture a brand's visual identity (brand palette, typography, logo) from brand guides, design files, marketing sites or an interview, and write it to IDENTITY_AUDIT.md for /ds-generate. Use when starting a design system, extracting brand colours and fonts from brand assets or a website, defining a brand for a new product, or when /ds-generate needs an Identity Audit.
---

# Visual identity

Write the **Visual identity** section of the **Identity Audit**: the Brand Palette, the brand's typography, its logo and its personality, which `/ds-generate` turns into the Brand Theme. Everything else in a brand guide (imagery, layout, iconography) is out of scope here; voice and tone belong to `/ds-voice`.

Scripts live in this skill's `scripts/` folder and need Node 22.18 or later. The project context format is in [references/project-context.md](references/project-context.md); read it before step 1.

## 1. Gather sources

1. Read the context block in `AGENTS.md`, and the Code Audit (`CODE_AUDIT` from the context block, else `CODE_AUDIT.md`) if it exists: its brand candidates and role table show how the brand is used in the product today.
2. Confirm where the audit goes: `IDENTITY_AUDIT` from the context block, else `IDENTITY_AUDIT.md` at the workspace root.
3. Ask the user for every brand source they have, in one question:
   - brand guides and documents (PDF, Markdown, slides)
   - design files: Figma links, read with the Figma tools when they are available
   - marketing sites and landing pages (URLs)
   - the logo: SVG, PNG, JPG or GIF
4. With no sources at all, run the interview in [references/brand-interview.md](references/brand-interview.md) instead of step 2, then continue at step 3.

Done when the output path is confirmed and you have the sources, or the user has said there are none and the interview is complete.

## 2. Extract

Read every source, and record for each what it contributed ("palette and fonts", "no visual content"). Take only:

- **Brand Palette:** each brand colour's name as the brand calls it, its exact value, its **role** (one of: primary, secondary, accent, surface, ink, support) and its usage rules (what it is for, proportions such as "accent under 10%", pairings to avoid). Prefer values stated in a guide over values sampled from a site; for a site, read its CSS for the colours on the logo, primary buttons, headers and hero sections, and ignore colours that only appear in photography.
- **Typography:** each family, the weights in use and what each is for (headlines, body, UI), any tracking or case rules, and the **licence**: where it comes from (Google Fonts, Adobe Fonts, a foundry), and whether it covers web, apps or both. An unknown licence is an open question, not an assumption. Give each family a system fallback stack of the same classification (serif, sans-serif, monospace).
- **Logo:** where the files live and which colour versions exist; "None provided" when there are none.
- **Logo usage:** the rules for the logo: clear space, minimum height, the Logo version each surface carries (Header, Sidebar, Footer) and misuse. Take a rule from a brand guide when the guide states it, marked `stated`. Infer the rest from how the app uses the logo today (its padding, its smallest rendered height, which version sits on which background), marked `inferred`. A rule neither source supports is `—`, never a guess.
- **App chrome:** how the app paints its own surfaces: body, header (top nav bar), sidebar and footer. Read the app's source first: the global stylesheet, the theme or Tailwind config, and the header, sidebar and footer components, found through the Code Audit's role table when there is one. Read computed styles from a live URL only when there is no source. For each surface, record its background, text, border and active or link colour as the **Brand Palette name** whose value it matches exactly. A value that matches no Brand Palette colour is discarded: record `—`, never the nearest colour. A surface the app does not have is `Not present`. Record a Dark table only when the app has a dark theme.
- **Personality:** three to five words the sources use for the brand's character, quoted where possible; "Not stated" when they say nothing.
- **Dark mode:** what the sources say about the brand on dark backgrounds; "Not specified" when nothing.
- **Gaps:** what the brand leaves undefined that a design system needs: an ink (text) colour, neutrals, feedback colours (error, warning, success, info), a dark-mode treatment.

When two sources disagree, keep the newer or more authoritative one and record the conflict.

Done when every source has been read, each brand colour has a value, role, usage and source, each family has weights, uses and a licence status, and the logo, logo usage, app chrome, personality, dark mode and gaps each have an entry.

## 3. Check

1. Check the contrast of the pairings that carry content, with `node <this skill>/scripts/contrast.mjs "<fg>" "<bg>"` (quote hex values in the shell):
   - every text colour the sources show on each brand surface;
   - white, black and the brand's ink on each brand colour that could carry text;
   - each App chrome surface's text on its background, in each mode recorded.
   Judge each by its use: **text** needs 4.5:1, **large text** (24px and up, or 18.7px bold and up) and **graphics** (icons, control borders) need 3:1. Logos and decoration are exempt. A failing pairing is a finding, not something to fix here.
2. When there is a Code Audit, note which brand colours sit close to a product colour, and which the product never uses. Without one, write "No Code Audit".
3. Show the user the Brand Palette, typography, App chrome table, every **inferred** logo rule, personality and contrast findings, and ask them to confirm or correct them. Say how many App chrome values were discarded for matching no Brand Palette colour, without recording them.

Done when the user has confirmed the palette, typography, App chrome and inferred logo rules.

## 4. Write

1. Write the section with [references/visual-identity-template.md](references/visual-identity-template.md). The file holds two sections, each between its own markers:
   - **File missing:** create it with the `# Identity Audit` title and your section.
   - **File exists:** replace only what sits between the `ds-skills:visual-identity` markers, or append your section when they are absent. Leave the `ds-skills:voice-and-tone` section exactly as it is.
2. Write `IDENTITY_AUDIT` to the context block, as the project context reference describes.
3. Ask whether to capture voice and tone too, while the sources are at hand. If yes and `/ds-voice` is available, run it with the same sources.
4. Name the next step:
   - a Code Audit or Design Audit exists: `/ds-generate`;
   - the workspace has UI source code (`.tsx`, `.jsx`, `.css` and similar outside `node_modules`): `/ds-audit`;
   - otherwise, a greenfield product: `/ds-research`.
