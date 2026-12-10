# /ds-audit

Inventories the design values an existing codebase already uses and writes `CODE_AUDIT.md`, the starting point for turning those values into design tokens.

## When to use it

You have a React or React Native codebase whose colours, spacing and type grew without a system, and you want to formalise them. Run it first in the existing-codebase flow, before `/ds-branding` and `/ds-generate`.

## What it does

1. Asks which folders to scan and where to write the audit.
2. Runs a script that finds every colour, length, font, shadow, duration, easing, z-index and opacity in CSS, SCSS, Less, inline styles, CSS-in-JS, React Native `StyleSheet`, Tailwind config and existing token files. Every spelling of a colour (`#fff`, `white`, `rgb(255,255,255)`) counts as one.
3. Reads the places each colour is used to work out its role: background, text, border, status, overlay. It also records the grey that can seed your Neutral, or that the code has none (only white, black and shadows), so `/ds-generate` knows to ask.
4. Finds the colours the app uses for info, error, warning and success: the solid fill, the pale background, the text and the border of each, with the hue each borrows from. A role the code has no colour for is marked as missing, not invented.
5. Merges near-duplicates and drops one-offs, giving a reason for each.
6. Shows you which platforms and screen sizes the code targets, and asks you to confirm.
7. Writes `CODE_AUDIT.md` and records its location, the Target Platforms and the Form Factors in `AGENTS.md`.

## What you get

`CODE_AUDIT.md`, with one section per token category, a table of colours by role, a status colours table (the slots `/ds-generate` fills for info, error, warning and success), the merges and drops with reasons, the inconsistencies worth fixing, and the questions the code could not answer.

## Requirements

Node 22.18 or later.
