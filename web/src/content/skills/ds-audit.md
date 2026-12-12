---
stage: capture
order: 1
tagline: Inventory the design values your codebase already uses.
description: Scan an existing React or React Native codebase for colours, spacing, type, shadows and motion, and write CODE_AUDIT.md.
produces: CODE_AUDIT.md
badge: start-here
reads:
  - The folders you choose to scan
  - CSS, SCSS, Less, inline styles, CSS-in-JS, React Native `StyleSheet`, Tailwind config and existing token files
writes:
  - "`CODE_AUDIT.md`"
  - Its location, Target Platforms and Form Factors, in the `AGENTS.md` Design System block
examples:
  - prompt: /ds-audit
    note: Asks which folders to scan and where to write the audit, then gets to work.
  - prompt: What colours and spacing values does this app actually use?
    note: The same audit, asked in your own words.
can:
  - Find every colour, length, font, shadow, duration, easing, z-index and opacity, counting every spelling of a colour (`#fff`, `white`, `rgb(255,255,255)`) as one.
  - Work out each colour's role (background, text, border, status, overlay) from where it's used.
  - Find the info, error, warning and success colours, and mark a role the code has no colour for as missing.
  - Merge near-duplicates and drop one-offs, with a reason for each.
  - Flag values off your spacing grid and list the inconsistencies worth fixing.
cannot:
  - Change your code. It reads your styles and writes only the audit and the context block.
  - Invent a value. A status colour or a grey the code doesn't have is recorded as missing, and `/ds-generate` asks you about it.
  - Create tokens. That's `/ds-generate`'s job, with this audit as its input.
faq:
  - q: Does my codebase need to be React?
    a: The audit is built for React and React Native projects, and reads every common way they style things, from plain CSS to `StyleSheet` and Tailwind config.
  - q: My app has no grey at all. Is that a problem?
    a: Not at all. The audit records that the code has no Neutral, and `/ds-generate` asks whether to add one or let one of your hues play that role.
  - q: How long does it take?
    a: The scan is a fast, dependency-free script. Most of the time goes into reading where each colour is used to work out its role.
next:
  - skill: ds-branding
    why: Add your brand's palette, type and logo, so the tokens carry the brand and not only the code.
---

## What it does

Most apps that grew without a design system have a hundred slightly different greys and a dozen paddings that were meant to be the same. `/ds-audit` finds all of them.

1. Asks which folders to scan and where to write the audit.
2. Runs a script that pulls every design value out of your styles, wherever they live.
3. Reads the places each colour is used to work out its **role**, and records the grey that can seed your Neutral, or that there isn't one.
4. Finds your status colours: the solid fill, pale background, text and border for info, error, warning and success.
5. Merges near-duplicates and drops one-offs, explaining each decision.
6. Shows you the Target Platforms and Form Factors it detected, and asks you to confirm.
7. Writes `CODE_AUDIT.md`: one section per token category, a colours-by-role table, the status colours, the merges and drops, inconsistencies, and the questions the code couldn't answer.

## When to use it

You have a React or React Native app whose colours, spacing and type grew organically, and you want to turn them into a system. It's the first step of the existing-codebase path, before `/ds-branding` and `/ds-generate`.
