# /ds-component-spec

Writes a Component Spec: one Markdown file per component that says what it is for, how it is built, which design tokens it uses and how it stays accessible. An agent can build the component from it, and your team can review it, before anyone writes code. It also edits existing specs.

## When to use it

After `/ds-generate`, whenever you plan a new component (a Button, a Dialog, Tabs) or need to change what one does. It writes specs only; building the component is a separate step.

## What it asks

1. **The category**, from a fixed list: Actions, Forms, Navigation, Feedback, Overlays, Content Display, Media, Layout, Data Visualization.
2. **The Target Platform**, `web` or `react-native`, from those your project targets. With one, it asks nothing.
3. **Create or edit.**
   - **Create:** the component's name and its goal, and at most one short round of follow-up questions when the goal leaves something open (controlled or not, which variants).
   - **Edit:** which spec, from those in the category folder; which sections; and what should change. When the category has no specs yet, it says so and offers to create one.

It shows the path and a summary before it writes anything.

## Porting a legacy component

`/ds-component-spec port <path>` (or "port our old Button into the design system") turns a component from a legacy design system into a spec for this one. The legacy code can be in this codebase or another one on your machine, and is only read.

1. It asks for the path first, a file or a folder, and reads the component, its style files, and any stories, tests or docs beside it.
2. It suggests the name, goal, category and Target Platform from the code, and asks the usual questions with those as the recommended answers.
3. The spec keeps the component's purpose and layout, but:
   - **tokens are chosen by role:** the legacy primary fill becomes your primary fill token, whatever its old value. A role you have no token for becomes a New Token Candidate;
   - **props follow your conventions**, and a migration table lists every rename, removal and behaviour change, so callers can be moved over;
   - **accessibility follows the WAI-ARIA pattern**, fixing what the legacy component missed;
   - a `Ported from` row and a Legacy value column record where it came from.

## What you get

`<design system>/src/components/<web|native>/<category>/<Name>/<Name>.spec.md`, beside the `/ds-components` primitives (`Flex`, `Row` and `Column` share the `layout/` folder, but are never specced):

- **A frontmatter table:** version `0.1.0`, status `Draft`, date, Target Platform, category and Code Language. Author and reviewers are left as `<TBD>` for you.
- **Nine sections:**
  1. Abstract, with non-goals
  2. Anatomy, as JSX
  3. API: each prop's type, default, and whether it takes design tokens or any value
  4. Accessibility: the WAI-ARIA pattern, keys, focus, screen readers, reduced motion
  5. More examples, edge cases included
  6. Design tokens
  7. Quick FAQ
  8. Do's and Don'ts
  9. Changelog
- **A short report:** the path, the line count, any New Token Candidates, and open questions.

Editing a spec bumps its version by the size of the change (patch, minor or major), dates it and adds a changelog row. Status stays yours to change.

## Rules it keeps

- **Tokens are real.** Every token in a spec comes from your token set. A need nothing covers is listed as a New Token Candidate, with the closest token you have.
- **ARIA is real.** Patterns and roles come from the WAI-ARIA Authoring Practices. React Native specs use React Native's roles, and say so when a pattern has none.
- **Specs stay focused.** A spec over 700 lines is written as drafted and flagged: the component is probably doing too much, and the report suggests how to split it.

## Requirements

A token set from `/ds-generate`. Node 22.18 or later. The `/ds-components` primitives are optional; with them installed, specs build on `Box`, `Text` and the layout components.
