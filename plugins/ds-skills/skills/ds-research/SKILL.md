---
name: ds-research
description: Interview the user about a new product's intended look and feel (palette, density, shape, depth, motion, typography, platforms) and write DESIGN_AUDIT.md, the greenfield input /ds-generate turns into design tokens. Use when starting a design system for a product with no codebase yet, choosing a colour palette or visual direction from scratch, or when /ds-generate needs a Design Audit.
---

# Design research

Build the **Design Audit** for a greenfield product by interviewing the user: one **topic** at a time, each answer feeding exactly one token category in `/ds-generate`. It plays the role a Code Audit plays for an existing codebase, so it records decisions as concrete values, not moods.

Scripts live in this skill's `scripts/` folder and need Node 22.18 or later. The project context format is in [references/project-context.md](references/project-context.md); read it before step 1.

## 1. Prepare

1. Read the context block in `AGENTS.md`.
2. Read the Identity Audit (`IDENTITY_AUDIT` from the context block, else `IDENTITY_AUDIT.md`). Its Brand Palette, typography, personality and "Not defined by the brand" list are the starting point for every topic; where the personality is "Not stated", ask for three to five words before topic 1. When it is missing, recommend running `/ds-branding` first and offer to run it; continue without it only if the user says so.
3. Check `node --version` is 22.18 or later. If it is older, tell the user the palette previews need it and stop.
4. Confirm where the audit goes: `DESIGN_AUDIT` from the context block, else `DESIGN_AUDIT.md` at the workspace root. If the file exists, ask whether to start over or revise it topic by topic, keeping the answers the user does not change.

Done when the Identity Audit has been read (or skipped by the user's choice) and the output path is confirmed.

## 2. Interview

Work through the topics in [references/topics.md](references/topics.md), in order, one round per topic. Every question carries your recommended answer, derived from the Identity Audit and the answers so far, so the user can accept it with "yes". Translate each answer into the concrete values the topic lists before moving on, and say them back.

Done when every topic has an answer the user confirmed, translated into values.

## 3. Write

1. Write the audit with [references/design-audit-template.md](references/design-audit-template.md), filling every section.
2. Write `DESIGN_AUDIT`, `TARGET_PLATFORMS` and `FORM_FACTORS` to the context block, as the project context reference describes.
3. Summarise the decisions in one table (topic, choice, values) and name the next step: `/ds-generate`.
