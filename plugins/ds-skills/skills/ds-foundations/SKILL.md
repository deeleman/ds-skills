---
name: ds-foundations
description: Run the whole ds-skills sequence to build a design system's Foundations, from an existing codebase (audit, branding, generate) or from scratch (branding, research, generate), then the catalogue and primitive components, with a checkpoint between steps and resuming where a previous run stopped. Use when starting a design system end to end, formalising an app's styles into design tokens in one go, or continuing an unfinished setup.
---

# Foundations

Take the project from where it is to a complete set of **Foundations**, by running the other ds-skills skills in order with a **checkpoint** after each. This skill only sequences: every step is the skill itself, run in full, asking its own questions and writing its own files. The sequence depends on the starting point:

| Step | Existing codebase | Greenfield |
| --- | --- | --- |
| 1 | `/ds-audit` → Code Audit | `/ds-branding` → Visual identity |
| 2 | `/ds-branding` → Visual identity | `/ds-research` → Design Audit |
| 3 | `/ds-generate` → tokens and theme | `/ds-generate` → tokens and theme |
| 4 | `/ds-catalogue` → catalogue | `/ds-catalogue` → catalogue |
| 5 | `/ds-components` (optional) | `/ds-components` (optional) |

`/ds-voice` is optional and rides with `/ds-branding`, which offers it while the brand sources are at hand. It is never a step of its own.

**Running a step:** invoke the skill by name. Where skills cannot be invoked, read the skill's `SKILL.md` in the sibling folder (`../ds-audit/SKILL.md` and so on) and follow it. Inside the sequence, two parts of a step skill change:

- **Its offers to run another skill** (`/ds-generate` offering `/ds-audit`, `/ds-components` offering `/ds-generate`, `/ds-voice` offering to rebuild the catalogue): decline them, since the sequence covers them, and report the missing input at the checkpoint. The one exception is `/ds-branding`'s offer of `/ds-voice`.
- **Its closing summary and next step:** keep the summary for the checkpoint, and leave the next step to the checkpoint.

Scripts live in this skill's `scripts/` folder and need Node 22.18 or later. The project context format is in [references/project-context.md](references/project-context.md); read it before step 1.

## 1. Take stock

1. Check `node --version` is 22.18 or later. If it is older, tell the user every step's scripts need it and stop.
2. Read the context block in `AGENTS.md`, then find what earlier runs left, at the paths the block gives or else the defaults. Without `DESIGN_SYSTEM_FOLDER`, tokens, catalogue and components are to do.

   | Step | Done when |
   | --- | --- |
   | Code Audit | `CODE_AUDIT.md` exists |
   | Visual identity | `IDENTITY_AUDIT.md` has a `ds-skills:visual-identity` section |
   | Voice & tone | `IDENTITY_AUDIT.md` has a `ds-skills:voice-and-tone` section |
   | Design Audit | `DESIGN_AUDIT.md` exists |
   | Tokens | `<TOKENS_PATH>/index.ts` or `index.js` exists, `src/theme/` holds the runtime and `src/theme/tokens.css` (web) or `src/theme/index.native.ts` or `.js` (React Native), and `node <this skill>/scripts/validate.mjs <tokens entry> --brand <brand entry>` passes; files present but failing these is **incomplete** |
   | Catalogue | `<CATALOGUE_PATH>/index.html` exists, with `<meta name="generator" content="ds-skills build-catalogue">` |
   | Components | `<DESIGN_SYSTEM_FOLDER>/src/components/shared/keys.ts` or `keys.js` exists |

3. Mark a done step **stale** when what it was built from changed after it:
   - **Tokens:** the Code Audit or Design Audit is newer than the newest file under `TOKENS_PATH` and `src/brands/`, or the Visual identity section's "Written by /ds-branding on" date is later than that file's date. Voice & tone changes never make tokens stale.
   - **Catalogue:** the tokens or `IDENTITY_AUDIT.md` are newer than its `index.html`.
   - **Components:** the tokens are newer than `keys.ts` or `keys.js`.
4. Settle the **starting point**: an audit decides first (a Code Audit means existing codebase, a Design Audit greenfield); without either, UI source code decides (`.tsx`, `.jsx`, `.css`, `.scss` and similar outside `node_modules`, build output and the Design System Folder means existing codebase, none means greenfield). When both audits exist, ask.
5. Show the user the plan: the sequence for the starting point, each step marked **done**, **stale**, **incomplete** or **to do**, with Voice & tone as an optional line under `/ds-branding`. A to-do step before a done one is **skipped (later steps built without it)**. Recommend starting from the first stale or incomplete step, else the first to-do step after the last done one. Ask the user to confirm the starting point and where to start: the recommendation, an earlier step to redo, or one single step.

Done when the user has confirmed the starting point and the first step.

## 2. Run the sequence

For each step from the confirmed one onwards:

1. Check the step again as in step 1 (an earlier step may have just made it stale). Skip it when it is done and fresh, unless the user asked to redo it.
2. Run the step's skill in full.
3. **Checkpoint.** Give the skill's own summary, then the decisions that shape later steps (Target Platforms, Theme Modes, the Brand Palette) and any input a step skill was missing. Ask: continue to the next step (named), redo this one, or stop here. After `/ds-catalogue`, the next step is `/ds-components`: recommend it for a product with React or React Native UI code, and offer to leave it for later. Stopping is safe: running `/ds-foundations` again takes stock and resumes.

When the user chose one single step, run it, give its checkpoint, and go to Hand over.

When a step cannot finish (validation that will not pass, a source the user has to fetch), stop the sequence there, say what is missing, and say that `/ds-foundations` resumes from that step.

Done when every step of the sequence is done, or the user chose to stop or skip it.

## 3. Hand over

1. Check the context block holds the keys the finished steps set, and that `CLAUDE.md` imports `@AGENTS.md`. Report any that are missing, with the skill that sets each.
2. Summarise the Foundations in one table: each step, its output, and its state (done, skipped, stopped).
3. Tell the user how to keep them current, running single skills from now on:

   | When | Run |
   | --- | --- |
   | The UI code changes a lot | `/ds-audit`, then `/ds-generate` |
   | The brand changes | `/ds-branding`, then `/ds-generate` and `/ds-catalogue` |
   | The writing guidance or copy changes | `/ds-voice` |
   | Tokens are edited by hand | `tokens:check` and `tokens:build`, then `/ds-catalogue` |
   | Tokens are regenerated | `/ds-catalogue` and `/ds-components` |

4. Name what comes after Foundations: speccing the project's own components (Button, Card…) with `/ds-component-spec`, then building them on the primitives and the component tokens, and adopting the tokens across the existing codebase, replacing the literal values the Code Audit found.
