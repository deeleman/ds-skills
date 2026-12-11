---
status: accepted
---

# TypeScript is the token source of truth; DTCG JSON is generated from it

Tokens are authored as TypeScript (`{{DESIGN_SYSTEM_FOLDER}}/src/tokens/{primitive,semantic,component}/*.ts`) so consumers get autocompletion without a build step and prop types such as `BgToken = 'surfaceRaised' | …` can be derived with template-literal types and never drift. W3C DTCG JSON (2025.10 format, `{{DESIGN_SYSTEM_FOLDER}}/dtcg/*.tokens.json`) is still emitted for Figma, Tokens Studio and Style Dictionary, but by a shipped script and never edited by hand.

Semantic and Component tokens reference lower tiers with **typed alias strings** that are paths from the tier root (`'color.gray.10'`, `'brand.color.forest'`, `'radius.md'`), or `{ ref, dark?, alpha? }` objects, rather than by importing the primitive values. A plain value would lose the reference, so the tier rules could not be validated, DTCG aliases could not be emitted, and dark mode would need a second hand-written copy of every token. With paths, a token states its light reference and dark mode follows the Reversed Palette automatically; a `dark` key on a reversible reference *is* an Override, visible in the code. `createTheme(brand)` resolves the paths to plain values per Theme Mode, so app code never sees them.

Amended by ADR 0007: TypeScript is the default Code Language, and a project can opt into JavaScript output typed through JSDoc and `.d.ts` files.

Generated TypeScript is restricted to erasable syntax (no `enum`, no `namespace`) and imports sibling files with explicit `.ts` extensions, inside a package with `"type": "module"`, so the kit's zero-dependency scripts can `import` the user's token files directly under Node ≥ 22.18 type stripping, without `tsx` or a compiler.

## Considered Options

- **DTCG JSON as the source, TypeScript generated.** The industry-standard direction, but it needs a build pipeline in every user project.
- **Both formats maintained by hand.** Rejected: they drift.
- **Object references (`bg.surface.default = gray[10]`).** Rejected for the reasons above, although it was this ADR's first wording.
