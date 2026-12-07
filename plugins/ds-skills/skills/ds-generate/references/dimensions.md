# Dimensions

The order `/ds-generate` proposes in, and for each dimension where its values come from. "Audit" means the Code Audit for an existing codebase and the Design Audit for a greenfield product; when both exist, the Code Audit wins on values the code already uses and the Design Audit on everything else. The contract in [token-contract.md](token-contract.md) fixes the names; this file fixes how values are chosen.

Every proposal is a table of tokens and values, followed by the **decisions** in it: the choices a person might reasonably make differently, each with what was chosen and why. For an existing codebase, every proposal also maps the audit's values onto the tokens: which audit values each token absorbs, and which audit values were merged or dropped, with the reason.

## 1. Colour primitives

- **Seeds:** the Design Audit's seeds as they are. From a Code Audit, take its families as audited: for the neutral, its most used colour with OKLCH lightness between 0.2 and 0.8 (white and black cannot seed a family); for each hue family, its most used colour in that same lightness range, never a tint. A family of tints only (a cream surface, pale status backgrounds) does not count towards the six Hues: map each tint to the nearest step of the closest family, or keep a brand surface in the Brand Palette. With more than six hue families, merge the pair whose roles overlap most and whose hues sit closest. Add the feedback hues (error, warning, success, info) the audit lacks. Keep feedback hues 30° or more from the brand colours where a seed still reads as its role; where none does (an orange brand accent beside error red), keep the closest seed that does and keep the two apart in lightness in every semantic pairing, recording it as a decision.
- **Build** each family with `node <this skill>/scripts/palette.mjs ramp "<seed>"` (`--neutral` for gray). Name hues by colour word.
- **Map** every audit colour to its nearest step: save each family's `ramp` output to a file, then run `node <this skill>/scripts/palette.mjs nearest "<colour>" <family.json> …`. An audit colour with no step within 0.03 is a decision: a new seed, an Override, or a merge the product will see.
- **Show** each family's light and dark rows and its warnings, and say which audit colours it absorbs.

## 2. Brand Theme

The Brand Palette from the Identity Audit, with each colour's role. Decide a `{ light, dark }` pair for every brand colour that carries text or surfaces, taking the dark value from the matching hue family. A brand colour with the accent role gets the optional `accent` tokens; brand surface colours may back `bg.neutral.default` and `bg.neutral.subtle`. Fonts: `body` (required), `display` and `mono` when the brand or audit has them, each with its fallback stack; flag any font whose licence does not cover every Target Platform.

## 3. Semantic colour

Fill every contract token, choosing steps by contrast (see the contract). Before proposing, write the pairs to a file, with each dark side worked out through the Reversed Palette (the family's `dark` row from `palette.mjs`), and check them all at once with `node <this skill>/scripts/contrast.mjs --pairs <file>`. For an existing codebase, start each token from the audit colour that plays its role, mapped to its step. Propose Overrides where the reversal gives the wrong result, and only there. `overlay.scrim` and `category` only when a use case exists (sheets and dialogs always need a scrim).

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

Shadows from the audit (smallest to largest), each with web and native values: the web box-shadow, and React Native shadow parts plus Android `elevation`. Dark mode: shadows stay dark; raised surfaces get lighter through `bg.raised.default`, never through shadows alone. Without audit values, start from these and soften or strengthen them with the depth choice:

| Token | Web | React Native |
| --- | --- | --- |
| `shadow.sm` | `0 1px 2px #0000001F` | offset 0/1, opacity 0.12, radius 2, elevation 1 |
| `shadow.md` | `0 2px 8px #00000024` | offset 0/2, opacity 0.14, radius 8, elevation 3 |
| `shadow.lg` | `0 8px 24px #0000002E` | offset 0/8, opacity 0.18, radius 24, elevation 8 |
| `shadow.xl` | `0 16px 48px #00000033` | offset 0/16, opacity 0.2, radius 48, elevation 16 |

## 10. Layers and motion

z-index from the audit's layers mapped onto the contract's names; durations and easings from the audit's motion, else the Design Audit's motion choice. Without an exit easing in either, use `[0.4, 0, 1, 1]`. Note the reduced-motion rule in the decisions record.

## 11. Opacity

Survey the use cases (disabled content, scrims, hover washes). Propose opacity tokens only for a use case that colour tokens do not already cover; "no opacity tokens" is a valid outcome and is recorded.

## 12. Component tokens

The fifteen contract components, plus any the codebase has as its own file and uses in several places. For each, the values that apply, keyed by size or part, all referencing the scales and Text Variants above. For an existing codebase, start from what the code's components use.
