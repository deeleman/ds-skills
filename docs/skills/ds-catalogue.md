# /ds-catalogue

Builds a visual catalogue of your design tokens: a single HTML page you can open from disk, share or host anywhere.

## When to use it

After `/ds-generate`, and again whenever tokens change. The page is built by a script, so the same tokens always give the same page, and rebuilding is safe.

## What it shows

- **Overview:** token counts per tier, colour families (and, when you declined a Neutral, the family that takes its place), Theme Modes, contrast results and Overrides.
- **Colour primitives:** every family, light and dark, with each step's value.
- **Brand Theme:** the brand's colours, with their dark-mode pairs.
- **App shell:** a preview of your app's header, sidebar, body and footer in its own colours, light and dark, with the logo placed as your logo usage rules say. Gaps are labelled, never filled in. Included when your Identity Audit has app chrome or logo usage.
- **Semantic colour:** every token in every mode, with the primitive it points at. Overrides are marked.
- **Contrast pairs:** each pair rendered as real text on its background, with its ratio and pass or fail per mode.
- **Spacing, layout, sizing, breakpoints, radius and border widths:** drawn to scale.
- **Typography:** families, weights, the type scale and every Text Variant as a specimen.
- **Elevation:** cards raised at each level, with the React Native shadow values.
- **Layers and motion:** each duration and easing pair as a demo you can play.
- **Component tokens:** each token with the value it resolves to.
- **Voice & tone:** included when your Identity Audit has that section.
- **Decisions:** your decisions record.

The page switches between system, light and dark using your own tokens, exactly as your product will. Click any token name to copy it.

A sidebar on the left holds your logo (or brand name) with the "Design Tokens Catalogue" tagline, and the list of sections. The header above the content holds only the mode switch and the Edit Mode toggle. It keeps your raised surface colour, as your tokens set it. The sidebar takes your secondary surface colour. When that colour blends into the page, as it can in an app whose surfaces are all one colour, it takes your weak brand fill, or else a soft tint of your brand hue, so the sidebar always stands out and your text stays readable on it.

## Edit Mode

Ask for it and the skill also serves the catalogue from a small local server (Node only, on `127.0.0.1`), which adds an **Edit tokens** toggle to the header. With it on, every token on the page becomes editable:

- **Change a value or a reference.** Primitive and Brand colours get a colour picker, scales a number, and Semantic and Component Tokens a list of the tokens they may point at under the tier rules.
- **See the impact first.** The overlay lists every Dependent Token, before and after, in each Theme Mode, and every contrast pair the edit moves, flagging the ones that fall below the contract minimum. The page previews the edit live.
- **Stage, then apply.** Apply writes the changed values straight into your token files, one literal each, runs `tokens:build` when you have it, and rebuilds the catalogue. An edit that breaks a contrast pair needs a second confirmation.

Run [`/ds-sync`](ds-sync.md) afterwards to commit the edits and open a pull request. Values written as code (shadows, easing curves) and dark Overrides are shown but edited in the token files.

## What it asks

Where to put the catalogue (default `<design system>/tokens-catalogue`), whether to open it in Edit Mode, and your logo files: every logo version in your Identity Audit, each placed as its usage rules say. The page records the options it was built with, so later runs reuse them without asking again. It loads Google Fonts for brand fonts that come from there.

## Requirements

A token set from `/ds-generate`, in TypeScript or JavaScript. Node 22.18 or later. Edit Mode also needs the token files in a git repository.
