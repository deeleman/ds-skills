# /ds-branding

Captures your brand's visual identity (brand palette, typography and logo) and writes it to `IDENTITY_AUDIT.md`, so the tokens `/ds-generate` creates carry the brand.

## When to use it

In both flows: after `/ds-audit` for an existing codebase, or first for a greenfield product. `/ds-generate` always needs its output.

## What it does

1. Asks for your brand sources: brand guides, Figma files, marketing sites, the logo. With none, it interviews you about the product's personality and proposes palette and typography directions to choose from.
2. Takes only the brand colours (with their usage rules), the fonts (with weights, uses and licences) and the logo. Imagery, layout and tone are left out. Voice and tone have their own skill, `/ds-voice`.
3. Checks the contrast of the colour pairings the brand uses, and compares the Brand Palette with what the product already uses when there is a `CODE_AUDIT.md`.
4. Asks you to confirm, then writes the Visual identity section of `IDENTITY_AUDIT.md`. If the file already has a Voice and tone section, that section is left untouched.
5. Offers to capture voice and tone from the same sources.

## What you get

The Visual identity section of `IDENTITY_AUDIT.md`. It contains the Brand Palette with roles and rules, typography with licences, logo files, contrast findings, and any conflicts between sources.

## Requirements

Node 22.18 or later.
