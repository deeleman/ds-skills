---
stage: generate
order: 5
tagline: Turn your audits into a complete, opinionated token set.
description: Generate primitive, semantic and component tokens with light and dark themes, a React and React Native theme runtime, CSS variables and DTCG JSON.
produces: Tokens, themes and a theme runtime
reads:
  - "`IDENTITY_AUDIT.md`"
  - "`CODE_AUDIT.md` or `DESIGN_AUDIT.md`"
writes:
  - Primitive, semantic and component tokens in TypeScript or JavaScript
  - Your Brand Theme
  - The theme runtime (`createTheme`, `ThemeProvider`, `useTheme`) and `tokens.css`
  - DTCG JSON for Figma, Tokens Studio and Style Dictionary
  - "`tokens:check` and `tokens:build` scripts, with no dependencies"
  - A decisions record, `docs/tokens-decisions.md`
examples:
  - prompt: /ds-generate
    note: Checks your audits, asks a few setup questions, then proposes the tokens one dimension at a time.
  - prompt: Add dark mode to our design tokens
    note: Re-runs with your existing decisions and shows a diff before writing anything.
can:
  - Propose every dimension in turn (colour, spacing, sizing, radius, borders, type, elevation, motion, opacity, component tokens), showing how your current values map onto the new tokens.
  - For the web, include breakpoints and container widths, so [components can respond](/components/flex/#change-with-the-container) to the screen or to the space they're given.
  - Write light and dark themes, or a single mode if you prefer.
  - Write TypeScript, or JavaScript typed with JSDoc and `.d.ts` files when your project has no TypeScript.
  - Validate tier rules, references in every mode, and WCAG contrast for every text, icon, border and focus pair.
  - Show a diff on later runs and write only what you accept.
cannot:
  - Run without an Identity Audit plus a Code or Design Audit. It offers to run the missing skill instead.
  - Make up its own token names. Every project follows the same fixed token contract, so components, catalogues and teammates can rely on them.
  - Build components. Primitives come from `/ds-components`, specs from `/ds-component-spec`.
faq:
  - q: Why "opinionated"?
    a: Every project gets the same token names and tiers. That's what lets the catalogue, the components and your teammates rely on them without reading your code first.
  - q: Can I use the tokens in Figma?
    a: Yes. It writes DTCG 2025.10 JSON that Figma, Tokens Studio and Style Dictionary can import.
  - q: How does dark mode switch on the web?
    a: It follows the system setting by default, switches with `data-theme` on `<html>`, and remembers the user's choice. On React Native it follows `Appearance`.
  - q: What if I disagree with a proposal?
    a: Change the specific items you don't like. Nothing is written until you accept, and the decisions record explains every choice and what was rejected.
next:
  - skill: ds-catalogue
    why: See every token you just made on one page, in light and dark.
  - skill: ds-components
    why: Start building UI on primitives typed to your tokens.
  - skill: ds-component-spec
    why: Plan your first component as a spec.
---

## What it does

This is where your audits become a design system. `/ds-generate`:

1. Checks you have an Identity Audit plus a Code or Design Audit.
2. Asks where the design system lives, the brand name, light and dark or a single mode, the Code Language, and whether to scaffold a package.
3. Proposes the tokens one dimension at a time, from colour primitives through to component tokens. Each proposal shows how your current values map onto the new tokens and explains its decisions. You accept it or change specific items.
4. Writes everything following a fixed token contract.
5. Validates the result and builds `tokens.css` and the DTCG files.
6. Writes a decisions record explaining every choice.

The result is a three-tier set: **Primitive Tokens** hold raw values, **Semantic Tokens** name the job (`bg.brand.strong`), and **Component Tokens** scope decisions to one component. [Styling with tokens](/components/styling/) shows how to use them in your code.

## When to use it

After `/ds-branding` and either `/ds-audit` or `/ds-research`. Run it again whenever your audits or your decisions change.
