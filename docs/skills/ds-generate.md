# /ds-generate

Turns your audits into a complete design token set: primitive, semantic and component tokens in TypeScript or JavaScript, a Brand Theme, light and dark themes, a theme runtime for React and React Native, CSS custom properties and DTCG JSON.

## When to use it

After `/ds-branding` and either `/ds-audit` (existing codebase) or `/ds-research` (greenfield). Run it again whenever the audits or your decisions change: it shows a diff and only writes what you accept.

## What it does

1. Checks it has an Identity Audit plus a Code or Design Audit, and offers to run the missing skill if not.
2. Asks where the design system lives, the brand name, whether you want light and dark or a single mode, the code language, and whether to scaffold a package. TypeScript is recommended. JavaScript is recommended instead when your project has no TypeScript: you get `.js` files typed with JSDoc and `.d.ts` files, so your editor still autocompletes tokens and nothing needs a build step.
3. Proposes the tokens one dimension at a time, in this order: colour primitives, Brand Theme, semantic colours, spacing and layout, sizing, radius, border width, typography, elevation, layers and motion, opacity, and component tokens. Each proposal shows how your current values map onto the new tokens and explains its decisions. You accept it or change specific items. When neither your code nor your brand has a grey, it first asks whether to add a Neutral (tinted from a brand colour, or pure gray) or to let one of your hues take its place. The palette holds six hues by default. When keeping to six would merge away one of your brand's colours, it asks whether to keep them, up to nine hues. At typography it asks whether you want a `display.xl` Text Variant for hero type; the answer is no unless your type scale has a hero size the standard ramp cannot hold.
4. Writes everything following a fixed token contract. Every project gets the same names, so components, catalogues and teammates can rely on them.
5. Validates the result: tier rules, references that resolve in every mode, and WCAG contrast for every text, icon, border and focus pair. Then it builds `tokens.css` and the DTCG files.
6. Writes a decisions record explaining every choice and what was rejected.

## What you get

```
<design system folder>/
  src/tokens/          primitive, semantic and component tokens
  src/brands/<brand>/  your Brand Theme
  src/theme/           createTheme, theme controllers, ThemeProvider, useTheme, tokens.css
  dtcg/                DTCG 2025.10 JSON for Figma, Tokens Studio and Style Dictionary
  scripts/tokens/      tokens:check and tokens:build, no dependencies
  docs/tokens-decisions.md
```

On the web, the theme follows the system setting by default (falling back to light), switches with `data-theme` on `<html>`, and remembers the user's choice. On React Native, it follows `Appearance`, uses hairline borders and Android's 48dp touch targets.

The values `useTheme()` returns are typed by token: a colour is a string, a space or size a number, so they go straight into a style without casts.

## Requirements

Node 22.18 or later.
