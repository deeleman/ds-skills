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

`/ds-voice` is optional and rides with `/ds-branding`, which offers it while the brand sources are at hand.

**Running a step:** invoke the skill by name. Where skills cannot be invoked, read the skill's `SKILL.md` in the sibling folder (`../ds-audit/SKILL.md` and so on) and follow it. A step skill ends by naming its own next step; here the checkpoint decides what comes next instead.

The project context format is in [references/project-context.md](references/project-context.md); read it before step 1.

## 1. Take stock

1. Check `node --version` is 22.18 or later. If it is older, tell the user every step's scripts need it and stop.
2. Read the context block in `AGENTS.md`, then find what earlier runs left, at the paths the block gives or else the defaults:

   | Step | Done when |
   | --- | --- |
   | Code Audit | `CODE_AUDIT.md` exists |
   | Visual identity | `IDENTITY_AUDIT.md` has a `ds-skills:visual-identity` section |
   | Voice & tone | `IDENTITY_AUDIT.md` has a `ds-skills:voice-and-tone` section |
   | Design Audit | `DESIGN_AUDIT.md` exists |
   | Tokens | `<TOKENS_PATH>/index.ts` exists |
   | Catalogue | `<CATALOGUE_PATH>/index.html` exists, with `<meta name="generator" content="ds-skills build-catalogue">` |
   | Components | `<DESIGN_SYSTEM_FOLDER>/src/components/shared/keys.ts` exists |

   A done step is **stale** when what it was built from changed after it: tokens older than any audit, a catalogue older than the tokens or the Identity Audit, components older than the tokens (compare modification times).
3. Settle the **starting point**: existing codebase when there is a Code Audit, or the workspace has UI source code (`.tsx`, `.jsx`, `.css`, `.scss` and similar outside `node_modules`, build output and the Design System Folder); greenfield when there is a Design Audit, or no UI code. With both audits present, ask which one `/ds-generate` should build from.
4. Show the user the plan: the sequence for the starting point, each step marked **done**, **stale** or **to do**, with the step to start from (the first stale or to-do step). Ask them to confirm the starting point and where to start: the recommendation, an earlier step to redo, or a single step.

Done when the user has confirmed the starting point and the first step.

## 2. Run the sequence

For each step from the confirmed one onwards:

1. Run the step's skill in full. Skip a done, fresh step unless the user asked to redo it.
2. **Checkpoint.** When the skill finishes, tell the user in a few lines what it wrote (files and context block keys) and the decisions that shape later steps (Target Platforms, Theme Modes, the Brand Palette). Then ask: continue to the next step (named), redo this one, or stop here. Stopping is safe: running `/ds-foundations` again resumes from step 1 of this skill, which finds what is done.
3. Before `/ds-components`, ask whether to install primitive components now (recommended for a product with React or React Native UI code), or leave it for later.

When a step cannot finish (validation that will not pass, a source the user has to fetch), stop the sequence there, say what is missing, and say that `/ds-foundations` resumes from that step.

Done when every step of the sequence is done or the user chose to stop or skip it.

## 3. Hand over

1. Check the context block now holds every key the steps set, and that `CLAUDE.md` imports `@AGENTS.md`.
2. Summarise the Foundations in one table: each step, its output, and its state (done, skipped, stopped).
3. Tell the user how to keep them current, running single skills from now on:

   | When | Run |
   | --- | --- |
   | The brand changes | `/ds-branding`, then `/ds-generate` and `/ds-catalogue` |
   | The writing guidance or copy changes | `/ds-voice` |
   | Tokens are edited by hand | `tokens:check` and `tokens:build`, then `/ds-catalogue` |
   | Tokens are regenerated | `/ds-catalogue` and `/ds-components` |

4. Name what comes after Foundations: building the project's own components (Button, Card…) on the primitives and the component tokens, and adopting the tokens across the existing codebase, replacing the literal values the Code Audit found.
