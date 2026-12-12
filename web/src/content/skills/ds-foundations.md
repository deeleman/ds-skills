---
stage: foundations
order: 0
tagline: The whole kit, in order, with a checkpoint after every step.
description: Run every ds-skills step in sequence, from audits to tokens, catalogue and primitive components, and resume any time.
produces: A complete design system foundation
reads:
  - Your codebase, if you have one
  - Whatever earlier runs already wrote
writes:
  - "`CODE_AUDIT.md` or `DESIGN_AUDIT.md`, and `IDENTITY_AUDIT.md`"
  - The token files and theme runtime
  - The token catalogue
  - The primitive components, if you want them
  - Every setting, in the `AGENTS.md` Design System block
examples:
  - prompt: /ds-foundations
    note: Works out whether you're starting from an existing codebase or from scratch, shows the plan, and asks where to begin.
  - prompt: Pick up the design system setup where we left off
    note: Finds what earlier runs wrote and resumes at the first step that's missing or stale.
can:
  - Detect your starting point (existing codebase or greenfield) from what's in the project.
  - Show the plan with each step marked done, stale or to do before running anything.
  - Run `/ds-audit` or `/ds-research`, `/ds-branding`, `/ds-generate`, `/ds-catalogue` and, if you want them, `/ds-components`.
  - Pause after every step so you can continue, redo it or stop.
  - Resume a stopped run, and redo a step whose inputs changed.
cannot:
  - Skip the questions each skill asks. Every step behaves exactly as it does when you run it alone.
  - Run `/ds-sync` or `/ds-component-spec`. Those come later, once the foundation exists.
  - Run `/ds-voice` as a step of its own. It's offered along the way by `/ds-branding`.
faq:
  - q: Do I have to use it, or can I run the skills one by one?
    a: Every skill works on its own. `/ds-foundations` just saves you remembering the order and checking what's already done.
  - q: What happens if I stop halfway?
    a: Nothing breaks. Run it again and it picks up at the first step that's missing or out of date.
  - q: How does it know a step is stale?
    a: It compares dates. For example, when your Code Audit is newer than your token files, the tokens step is marked stale and offered again.
next:
  - skill: ds-sync
    why: Once you start editing tokens in the catalogue, ship the changes as a pull request.
  - skill: ds-component-spec
    why: Plan your first real component on top of the new tokens.
---

## What it does

`/ds-foundations` is the conductor. It looks at your project, works out whether you're formalising an existing app or starting from a blank page, and lays out the plan, with each step marked **done**, **stale** or **to do**.

Then it runs the skills in order:

- **Existing codebase:** `/ds-audit` → `/ds-branding` → `/ds-generate` → `/ds-catalogue` → `/ds-components` (optional)
- **Greenfield:** `/ds-branding` → `/ds-research` → `/ds-generate` → `/ds-catalogue` → `/ds-components` (optional)

After each step it tells you what was written and asks whether to carry on, redo the step or stop for now. At the end you get a summary of everything created, and which skill to reach for when something changes later.

## When to use it

When you want the whole setup rather than a single step, which is the common case. It's also the easiest way back in: run it again whenever you like, and it continues where the last run stopped.
