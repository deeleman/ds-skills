# Dimensions

The order `/ds-generate` proposes in, and for each dimension where its values come from. "Audit" means the Code Audit for an existing codebase and the Design Audit for a greenfield product; when both exist, the Code Audit wins on values the code already uses and the Design Audit on everything else. The contract in [token-contract.md](token-contract.md) fixes the names; this file fixes how values are chosen.

Every proposal is a table of tokens and values, followed by the **decisions** in it: the choices a person might reasonably make differently, each with what was chosen and why. For an existing codebase, every proposal also maps the audit's values onto the tokens: which audit values each token absorbs, and which audit values were merged or dropped, with the reason.

## 1. Colour primitives

- **Seeds:** the Design Audit's seeds as they are. From a Code Audit, the most used colour of each family: its neutral family, then each hue family, merging families whose hues sit less than 30° apart. Add the feedback hues (error, warning, success, info) the audit lacks, keeping each 30° or more from the brand colours.
- **Build** each family with `node <this skill>/scripts/palette.mjs ramp "<seed>"` (`--neutral` for gray). Name hues by colour word.
- **Map** every audit colour to its nearest step (smallest OKLab distance). An audit colour far from every step (no step within 0.03) is a decision: a new seed, an Override, or a merge the product will see.
- **Show** each family's light and dark rows and its warnings, and say which audit colours it absorbs.

## 2. Brand Theme

The Brand Palette from the Identity Audit, with each colour's role. Decide a `{ light, dark }` pair for every brand colour that carries text or surfaces, taking the dark value from the matching hue family. Fonts: `body` (required), `display` and `mono` when the brand or audit has them, each with its fallback stack; flag any font whose licence does not cover every Target Platform.

## 3. Semantic colour

Fill every contract token, choosing steps by contrast (see the contract), and check each pair with `contrast.mjs` in both modes before proposing. For an existing codebase, start each token from the audit colour that plays its role, mapped to its step. Propose Overrides where the reversal gives the wrong result, and only there. `overlay.scrim` and `category` only when a use case exists (sheets and dialogs always need a scrim).

## 4. Spacing and layout

- **Space:** the contract scale on a 4px grid. From a Code Audit, keep the scale steps the code uses and note the off-grid values each step absorbs (13px → `md` 12px).
- **Layout:** screen inset, gutter, stack and section gaps per Form Factor, from the audit's density.
- **Breakpoints:** web only, one per Form Factor beyond phone.

## 5. Sizing

Control heights from the audit's density and Form Factors (on touch Form Factors at least the touch target); icon and avatar sizes from the code, else 12/16/20/24 and 24/32/40/56.

## 6. Radius

From the audit's shape: the radius values in use mapped onto `xs`…`xl`, or the Design Audit's shape choice.

## 7. Border width

`hairline`, `thin` and `thick` from the widths in use; focus ring widths belong to `thick` unless the code uses something else.

## 8. Typography

Font sizes and line heights as pairs on the 4px grid, from the audit's type scale (base size and ratio for greenfield). Weights the brand's fonts ship. Letter spacing: tight for display sizes, wide for small uppercase labels. Then the Text Variants, each naming its family, weight, size and spacing.

## 9. Elevation

Shadows from the audit (smallest to largest), each with web and native values: the web box-shadow, and React Native shadow parts plus Android `elevation`. Dark mode: shadows stay dark; raised surfaces get lighter through `bg.raised.default`, never through shadows alone.

## 10. Layers and motion

z-index from the audit's layers mapped onto the contract's names; durations and easings from the audit's motion, else the Design Audit's motion choice. Note the reduced-motion rule in the decisions record.

## 11. Opacity

Survey the use cases (disabled content, scrims, hover washes). Propose opacity tokens only for a use case that colour tokens do not already cover; "no opacity tokens" is a valid outcome and is recorded.

## 12. Component tokens

The fifteen contract components, plus any the Code Audit shows the product uses repeatedly. For each, the values that apply, keyed by size or part, all referencing the scales and Text Variants above. For an existing codebase, start from what the code's components use.
