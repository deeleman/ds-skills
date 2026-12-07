# /ds-foundations

Runs the whole kit in order, with a checkpoint after each step, to take your project from scattered styles (or nothing at all) to a complete design system foundation: audits, tokens, theme, catalogue and primitive components.

## When to use it

When you want the whole setup rather than a single step, which is the common case. Run it again any time: it finds what earlier runs did and picks up where they stopped, or redoes a step whose inputs changed.

## What it does

1. Checks what already exists (audits, tokens, catalogue, components) and works out your starting point: an existing codebase or a greenfield product.
2. Shows you the plan, with each step marked done, stale or to do, and asks where to start.
3. Runs each skill in turn:
   - **Existing codebase:** `/ds-audit`, `/ds-branding`, `/ds-generate`, `/ds-catalogue`, then optionally `/ds-components`.
   - **Greenfield:** `/ds-branding`, `/ds-research`, `/ds-generate`, `/ds-catalogue`, then optionally `/ds-components`.

   `/ds-branding` offers `/ds-voice` along the way. Each skill asks its own questions, exactly as when you run it alone.
4. After each step, tells you what was written and asks whether to continue, redo the step or stop. Stopping is safe: run it again to resume.
5. Ends with a summary of everything created, and which skill to run when something changes later.

## What you get

Everything the individual skills produce: `CODE_AUDIT.md` or `DESIGN_AUDIT.md`, `IDENTITY_AUDIT.md`, the token files and theme runtime, the catalogue, and optionally the primitive components, with every setting recorded in the `AGENTS.md` context block.

## Requirements

Node 22.18 or later.
