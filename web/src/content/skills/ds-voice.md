---
stage: capture
order: 4
tagline: Write down how your brand speaks, moment by moment.
description: Capture voice, tone and copywriting rules from guides, sites and product copy, or an interview, into IDENTITY_AUDIT.md.
produces: IDENTITY_AUDIT.md (Voice & tone)
badge: optional
reads:
  - Brand and content style guides, marketing sites
  - Product copy (UI strings, translation files, screens), emails and help articles
writes:
  - The Voice & tone section of `IDENTITY_AUDIT.md`
examples:
  - prompt: /ds-voice
    note: Asks for your sources, or interviews you with sample copy when there are none.
  - prompt: Extract our tone of voice from the app's translation files and the help centre
    note: Point it at the copy you already ship.
can:
  - Separate what your guides **state** from what your copy only **shows**, and ask you to confirm the second kind.
  - Describe the voice as three or four traits, each as "we are, we are not, in practice".
  - Set the tone for each moment (marketing, success, empty states, errors, destructive actions, reminders) with real examples.
  - Record grammar and mechanics, a word list, and UI copy patterns for buttons, errors, empty states and more.
  - Carry over the rules you confirmed and the conflicts you settled when you run it again.
cannot:
  - Change your tokens. It can run before or after `/ds-generate`.
  - Touch the Visual identity section of `IDENTITY_AUDIT.md`.
  - Rewrite your product's copy. It documents the rules; applying them is up to you.
faq:
  - q: Why is it optional?
    a: Tokens don't depend on it. But anyone (or any agent) writing copy for the product will thank you for it.
  - q: What if our guide and our emails disagree?
    a: It notes the conflict, say a guide that bans exclamation marks and an email with three, and asks you to settle it.
  - q: Does it show up in the catalogue?
    a: Yes. When you have a catalogue, it offers to rebuild it with a Voice & tone section.
next:
  - skill: ds-generate
    why: Carry on to the tokens, if you haven't yet.
  - skill: ds-catalogue
    why: Rebuild the catalogue so it gains a Voice & tone section.
---

## What it does

Your colours and fonts are only half of how a product feels. `/ds-voice` captures the other half: how it **writes**.

1. Asks for your sources: style guides, marketing sites, product copy, emails, help articles. With none, it interviews you and writes sample copy for you to react to until it sounds right.
2. Separates stated rules from observed habits, and marks the observed ones so you can confirm them.
3. Asks you to confirm the voice, settle conflicts and, optionally, fill gaps.
4. Writes the Voice & tone section of `IDENTITY_AUDIT.md`, next to the visual identity, so people and agents have one place to look.

## When to use it

Right after `/ds-branding`, which offers it with the same sources, or on its own at any time. Run it again whenever your guides or your copy change.
