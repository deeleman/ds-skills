---
stage: evolve
order: 9
tagline: Plan a component as a spec before anyone writes code.
description: Write, edit or port a Component Spec, the Markdown contract for one component, with its API, anatomy, accessibility and design tokens.
produces: <Name>.spec.md
reads:
  - Your token set from `/ds-generate`
  - The `/ds-components` primitives, when installed
  - Legacy component code, stories, tests and docs, when porting
writes:
  - "`<design system>/src/components/<web|native>/<category>/<Name>/<Name>.spec.md`"
examples:
  - prompt: /ds-component-spec
    note: Asks the category, the Target Platform, and whether to create or edit.
  - prompt: /ds-component-spec port src/legacy/Button
    note: Turns a legacy component into a spec for your new design system.
can:
  - Write nine sections, abstract, anatomy, API, accessibility, examples, design tokens, FAQ, do's and don'ts, and changelog.
  - Edit an existing spec, bumping its version by the size of the change and adding a changelog row.
  - Port a legacy component, choosing tokens by role and listing every prop rename, removal and behaviour change in a migration table.
  - Follow the WAI-ARIA Authoring Practices for web, and React Native's roles for native.
  - Flag a spec over 700 lines and suggest how to split the component.
cannot:
  - Write code. A spec is a contract; building the component is a separate step.
  - Invent tokens. A need no token meets becomes a New Token Candidate, with the closest token you have.
  - Invent ARIA roles, or overwrite an existing spec without asking.
faq:
  - q: Who is the spec for?
    a: Both an agent and your team. An agent can build the component from it, and your team can review it before anyone writes code.
  - q: What does porting keep from the legacy component?
    a: Its purpose and layout. Tokens are chosen by role, props follow your conventions, and accessibility follows the WAI-ARIA pattern, fixing what the old one missed.
  - q: Can the legacy code live in another repo?
    a: Yes, anywhere on your machine. It's only read.
  - q: Who sets the status and reviewers?
    a: You. New specs start as version `0.1.0` with status `Draft`, and author and reviewers are left as `<TBD>`.
next:
  - skill: ds-components
    why: Install the primitives your specs build on, if you haven't yet.
---

## What it does

A **Component Spec** is one Markdown file that says what a component is for, how it's built, which design tokens it uses and how it stays accessible.

1. Asks the **category** (Actions, Forms, Navigation, Feedback, Overlays, Content Display, Media, Layout or Data Visualization).
2. Asks the **Target Platform**, web or React Native, when your project has both.
3. **Create or edit:** for a new spec, the component's name and goal, with at most one short round of follow-ups. For an edit, which spec, which sections and what should change.
4. Shows the path and a summary before writing anything.

### Porting a legacy component

`/ds-component-spec port <path>` reads a component from your old design system, suggests the name, goal and category from the code, and writes a spec for the new one, with a migration table so callers can be moved over.

## When to use it

After `/ds-generate`, whenever you plan a new component or need to change what one does.
