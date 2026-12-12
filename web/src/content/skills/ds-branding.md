---
stage: capture
order: 2
tagline: Capture your brand's palette, typography and logo.
description: Read brand guides, design files and marketing sites, or interview you, and write the Visual identity section of IDENTITY_AUDIT.md.
produces: IDENTITY_AUDIT.md (Visual identity)
badge: start-here
reads:
  - Brand guides, Figma files, marketing sites and logo files
  - Your app's global styles and chrome (header, sidebar, footer), when there's a codebase
  - "`CODE_AUDIT.md`, when it exists"
writes:
  - The Visual identity section of `IDENTITY_AUDIT.md`
examples:
  - prompt: /ds-branding
    note: Asks for your brand sources, or offers an interview when you have none.
  - prompt: Pull our brand colours and fonts from acme.com and our brand guide PDF
    note: Point it straight at the sources you have.
can:
  - Take the Brand Palette with its usage rules, the fonts with weights, uses and licences, and the logo.
  - Read Logo Usage rules (clear space, minimum height, which version sits on which surface) and your App Chrome.
  - Interview you about the product's personality and propose palette and type directions when there's no brand yet.
  - Check the contrast of the colour pairings your brand uses.
  - Compare the Brand Palette with what the product already uses, when there's a Code Audit.
cannot:
  - Approximate a colour. A value that matches no Brand Palette colour is discarded, not rounded to the nearest one.
  - Capture voice and tone. That's `/ds-voice`, which it offers to run with the same sources.
  - Touch an existing Voice & tone section of `IDENTITY_AUDIT.md`.
faq:
  - q: We don't have a brand guide. Can I still use it?
    a: Yes. It interviews you about the product's personality and proposes palette and typography directions to pick from.
  - q: Why does `/ds-generate` always need it?
    a: The Identity Audit is what makes the Brand Theme. Without it your tokens would be correct but anonymous.
  - q: Our marketing site and our app use different blues. Which one wins?
    a: Neither, silently. Conflicts between sources are listed in the audit and you decide.
next:
  - skill: ds-research
    why: On a greenfield product, decide the look and feel next.
  - skill: ds-generate
    why: With a Code Audit already done, you're ready to generate tokens.
  - skill: ds-voice
    why: Optional. Capture how the brand writes while the sources are at hand.
---

## What it does

`/ds-branding` makes sure the tokens you generate look like **your** product, not a template.

1. Asks for your brand sources: guides, Figma files, marketing sites, the logo. With none, it interviews you instead.
2. Takes the brand colours and their rules, the fonts and their licences, the logo and its usage rules, and how your app paints its body, header, sidebar and footer.
3. Checks the contrast of the pairings your brand uses, and compares the palette with the colours already in your code.
4. Asks you to confirm, then writes the Visual identity section of `IDENTITY_AUDIT.md`.
5. Offers to capture voice and tone from the same sources.

## When to use it

On both paths. After `/ds-audit` for an existing codebase, or as the very first step for a greenfield product.
