# Design tokens: decisions

<!-- Written by /ds-generate on 2026-12-07. Updated on every run. -->

## Context

A design token is a named design decision, such as a colour, a spacing step or a type style, stored once and used everywhere. Fernwood's tokens come in three tiers. Primitives hold raw values; semantic tokens give those values a job; component tokens hold one component's settings. Each section below explains one dimension, lists its tokens, says how it behaves in dark mode and records the choices that shaped it.

| Tier | Holds | Example | Used by |
| --- | --- | --- | --- |
| Primitive | raw values, named by appearance | `color.teal.70` | semantic and component tokens only |
| Semantic | a job, pointing at a primitive | `bg.brand.strong` | app code |
| Component | one component's settings | `button.radius` | components |

## Requirements

- R-1: App code uses semantic and component tokens only.
- R-2: The core is brand-agnostic; the brand lives in the Brand Theme `fernwood`.
- R-3: Theme Modes: light and dark, dark derived by the Reversed Palette.
- R-4: Every text pair meets 4.5:1 and every icon, control boundary and focus indicator 3:1, in every mode.
- R-5: Names describe purpose.
- R-6: Target Platforms web and React Native; Form Factors web: phone, desktop; React Native: phone.

## Decision

### Colour primitives

One warm neutral and five hues, each a ten-step family built from the Design Audit's seeds. Step 10 is lightest.

| Family | Seed | Role | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gray | #F6F1E7 (Cream) | neutral | #F7F7F5 | #ECEBE8 | #DBD9D4 | #C1BDB7 | #928E85 | #736E65 | #5E5A52 | #4B4740 | #35322D | #211F1B |
| teal | #2F5D50 (Forest) | brand | #F2F8F6 | #E2EFEA | #C8DFD7 | #A4C7BB | #6B9789 | #497A6B | #2F5D50 | #295145 | #1A3A31 | #0D241E |
| red | #C62845 | error | #FFF4F4 | #FFE4E4 | #FFCACB | #FF9FA3 | #E85D6B | #C62845 | #A90C33 | #890026 | #640019 | #42000D |
| amber | #C98A00 | warning | #FFF5E8 | #F7DFBE | #E7BE81 | #C98A00 | #B97F00 | #936400 | #7A5200 | #614000 | #462D00 | #2D1B00 |
| green | #4C8A1E | success | #F1FAED | #DFF2D6 | #C4E5B3 | #9CCF81 | #4C8A1E | #3F7E00 | #346B00 | #285500 | #1B3D00 | #041200 |
| blue | #2563EB | info | #F3F7FF | #E1ECFF | #C6DAFF | #9BBEFF | #518AFF | #2563EB | #134CCB | #083AA8 | #03277E | #001656 |

**Light and dark:** dark mode reads each family backwards (step N becomes step 110 − N). No family has palette warnings.

**Decisions that shaped it:**
- The Design Audit's "forest" family is named `teal`, because the contract names hues by colour word and Forest's hue (173°) is teal. Rejected: `green`, which is the success family 38° away.
- Ember (#C8553D) has no family. It sits 16° from the error red, and an `orange` family would invite promotions that read as errors. It stays a single Brand Theme colour. Rejected: a sixth `orange` family.
- Deep Forest (#234740, 0.034 from `teal.80`), Cream, Oat and Ember are Brand Theme colours, not primitives, so they keep their exact values.

### Brand Theme

| Name | Light | Dark | Role |
| --- | --- | --- | --- |
| `forest` | #2F5D50 | #A4C7BB (`teal.40`) | primary: brand fills, brand text, switch track |
| `deepForest` | #234740 | #C8DFD7 (`teal.30`) | pressed brand fills |
| `cream` | #F6F1E7 | #211F1B (`gray.100`) | page surface; text on Forest |
| `oat` | #E9DDD6 | #35322D (`gray.90`) | secondary surface, tags |
| `ember` | #C8553D | same | promotions; graphics and large text only |

Fonts: `body` Inter (400, 500, 600) and `display` Fraunces (600, 700), both SIL OFL and so licensed for web and apps. No mono font.

**Decisions that shaped it:**
- Cream is the page background (`bg.neutral.default`), because the guide says Forest and Cream cover most of any composition. Rejected: `gray.10`, which lost Cream's warmth.
- Ember is used by no semantic token. The contract has no accent role; promotions use it directly from the Brand Theme until one exists (see Deferred).

### Semantic colour

| Token | Light | Dark |
| --- | --- | --- |
| `bg.neutral.default` / `subtle` / `strong` / `pressed` | `brand.color.cream` / `brand.color.oat` / `gray.30` / `gray.40` | brand dark / brand dark / `gray.80` / `gray.70` |
| `bg.raised.default` | `white` | `gray.90` (Override) |
| `bg.inverse.default` | `gray.100` | `gray.10` |
| `bg.brand.strong` / `weak` / `pressed` | `forest` / `teal.20` / `deepForest` | brand dark / `teal.90` / brand dark |
| `bg.<status>.strong` / `weak` | `<hue>.60` / `<hue>.10` | `<hue>.50` / `<hue>.100` |
| `bg.disabled` | `gray.20` | `gray.90` |
| `text.primary` / `secondary` / `tertiary` / `disabled` | `gray.100` / `gray.80` / `gray.70` / `gray.50` | reversed |
| `text.inverse.primary` / `secondary` | `gray.10` / `gray.40` | reversed |
| `text.brand`, `text.onBrand` | `forest`, `cream` | brand dark |
| `text.<status>`, `text.onStatus` | `<hue>.70`, `white` | `<hue>.40`, `black` |
| `fg.neutral.default` / `subtle` / `disabled` | `gray.90` / `gray.70` / `gray.50` | reversed |
| `fg.inverse`, `fg.brand`, `fg.onBrand` | `gray.10`, `forest`, `cream` | reversed / brand dark |
| `fg.<status>`, `fg.onStatus` | `<hue>.60`, `white` | `<hue>.50`, `black` |
| `border.neutral.default` / `subtle` / `strong` | `gray.30` / `gray.20` / `gray.60` | reversed |
| `border.brand`, `border.<status>`, `border.disabled` | `forest`, `<hue>.60`, `gray.20` | brand dark / reversed |
| `interaction.focusRing`, `selection` | `teal.60`, `teal.20` | `teal.50`, `teal.90` |
| `interaction.link.default` / `pressed` | `teal.70` / `teal.80` | `teal.40` / `teal.30` |
| `interaction.track.on` / `off` | `forest` / `gray.50` | brand dark / `gray.60` |
| `overlay.scrim` | `black` at 50% | `black` at 50% (Override) |

**Light and dark:** two Overrides. `bg.raised.default` would reverse to black, darker than the page; raised surfaces must get lighter in dark mode, so it uses `gray.90`. `overlay.scrim` would reverse to white at 50%, a white wash over the page; it stays black.

**Decisions that shaped it:**
- `border.neutral.strong` is `gray.60`, because `gray.50` reaches only 2.90:1 on Cream. The palette's guarantees hold against `gray.10`, not against brand surfaces.
- Status `weak` fills are step 10, because amber text on `amber.20` fell to 4.35:1 in dark mode. Rejected: step 20.
- One `onStatus` colour (white, black in dark) works on all four status fills at step 60. Rejected: amber at 40, which would need dark text.
- The pair `interaction.focusRing` on `bg.brand.strong` is left out of `pairs`. No colour reaches 3:1 against both white and Forest, which are only 7.49:1 apart. Focus rings are drawn with a 2px offset, so the ring sits on the surrounding surface, which the remaining focus pairs cover. Rejected: darkening the brand fill, which would stop it being Forest.
- No `category` tokens: no tags, avatars or charts need hue coding yet.

### Spacing and layout

| Token | Value |
| --- | --- |
| `space` | none 0, xxs 2, xs 4, sm 8, md 12, lg 16, xl 20, 2xl 24, 3xl 32, 4xl 40, 5xl 48, 6xl 64 |
| `layout.screenInset` | phone `space.lg` (16), desktop `space.3xl` (32) |
| `layout.gutter` | phone `space.lg` (16), desktop `space.2xl` (24) |
| `layout.stackGap`, `sectionGap` | `space.md` (12), `space.5xl` (48) |
| `breakpoint.desktop` | 1024 |

**Decisions that shaped it:**
- The default scale on a 4px grid, because the comfortable density (gap 12, inset 16/32) sits on it.
- One breakpoint, `desktop`, because tablet is not a Form Factor. Marketing pages' 64–96px section spacing is a page-layout choice, not a token.

### Sizing

| Token | Value |
| --- | --- |
| `size.icon` | xs 12, sm 16, md 20, lg 24 |
| `size.avatar` | sm 24, md 32, lg 40, xl 56 |
| `size.control` | sm 40, md 48, lg 56 |
| `size.touchTarget` | 44 (48 on Android) |

**Decisions that shaped it:**
- `control.md` is 48, the touch height, and desktop web uses `control.sm` (40). Tokens have no per-Form-Factor values, so the choice of size moves to the component. Rejected: md 40, which would put touch controls below the audit's 48.

### Radius

`none` 0, `xs` 4, `sm` 8 (controls, tags, chips), `md` 12 (cards, menus, toasts), `lg` 16 (dialogs, sheets), `xl` 24, `full` 9999. From the Design Audit's soft shape.

### Border width

`hairline` 1 (StyleSheet.hairlineWidth on React Native), `thin` 1, `thick` 2 (focus rings, focused fields).

### Typography

| Key | fontSize | lineHeight |
| --- | --- | --- |
| sm | 13 | 20 |
| md | 16 | 24 |
| lg | 19 | 28 |
| xl | 23 | 28 |
| 2xl | 28 | 36 |
| 3xl | 33 | 40 |
| 4xl | 40 | 48 |

Weights: regular 400, medium 500, semibold 600, bold 700 (Fraunces only). Letter spacing: tight −0.02em (Fraunces above 32px), normal 0em, wide 0.06em (small uppercase labels).

| Variant | Family | Weight | Size | Spacing |
| --- | --- | --- | --- | --- |
| display lg / md / sm | Fraunces | bold / semibold / semibold | 4xl / 3xl / 2xl | tight / tight / normal |
| title lg / md / sm | Fraunces / Inter / Inter | semibold | xl / lg / md | normal |
| body lg / md / sm | Inter | regular | lg / md / sm | normal |
| label lg / md / sm | Inter | medium / medium / semibold | md / sm / sm | normal / normal / wide |
| caption md | Inter | regular | sm | normal |

**Decisions that shaped it:**
- Seven sizes on a 1.2 ratio from 16px, keyed `sm` to `4xl` so that `md` is the 16px base. Rejected: starting at `xs`, which would make the body size `sm`.
- `title.lg` uses Fraunces, because the brand sets headlines in it; smaller titles use Inter for legibility.

### Elevation

| Token | Shadow | Web | Native elevation |
| --- | --- | --- | --- |
| `elevation.raised` | `shadow.sm` | 0 1px 2px / 0 1px 3px, warm black 6–8% | 2 |
| `elevation.overlay` | `shadow.md` | 0 4px 12px / 0 2px 4px, 6–10% | 6 |
| `elevation.modal` | `shadow.lg` | 0 12px 32px / 0 4px 8px, 8–16% | 12 |

**Light and dark:** shadows stay dark; raised surfaces get lighter through `bg.raised.default`.

### Layers and motion

`zIndex`: base 0, raised 10, sticky 100, overlay 1000, modal 1100, toast 1200. `duration`: fast 150, normal 250, slow 400 ms. `easing`: standard (0.4, 0, 0.2, 1), enter (0, 0, 0.2, 1), exit (0.4, 0, 1, 1).

**Decisions that shaped it:**
- The exit curve is not in the audit; (0.4, 0, 1, 1) is the standard accelerate curve that mirrors `enter`.
- Reduced motion: when the user asks for reduced motion, replace movement with fades at `duration.fast`.

### Opacity

No opacity tokens. Disabled states have their own colour tokens and the scrim carries its own transparency.

### Component tokens

The fifteen contract components. All colours stay semantic.

| Component | Radius | Height or size | Padding | Text | Other |
| --- | --- | --- | --- | --- | --- |
| badge | full | icon.md (20) | x xs | label.sm | |
| tag | sm | avatar.md (32) | x sm | label.md | hairline border |
| chip | sm | control.sm | x md | label.md | thin border, fast |
| tooltip | xs | | x sm, y xs | caption.md | overlay layer, fast enter |
| button | sm | control sm/md/lg | x md/lg/xl | label.md/lg/lg | thin border, fast |
| textField | sm | control.md | x md | label, body.md, caption | thin, thick on focus |
| segmentedControl | sm | control.sm | x md, y xxs | label.md | normal |
| menu | md | items control.md | y xs, items x md | body.md | overlay elevation and layer |
| card | md | | lg | title.md, body.md | hairline border, raised |
| toast | md | | x lg, y md | label.lg, body.sm | overlay elevation, toast layer |
| sheet | lg | | x lg, y 2xl | title.lg, body.md | modal, slow enter |
| dialog | lg | | 2xl | title.lg, body.md | modal, normal enter |
| avatar | full | avatar sm–xl | | caption to title.md | thin border |
| switch | full | track 48 × 24, thumb 20 | gap xxs | | fast |
| divider | | | gap md | | hairline |

**Decisions that shaped it:**
- Badge, tag and switch borrow sizes from the icon, avatar and control scales, because the contract has no small-control scale. Rejected: new size primitives outside the contract.

## Consequences

- App code styles with semantic and component tokens: `var(--bg-neutral-default)` or `cssVar("bg.neutral.default")` on web, `useTheme()` on React Native. Colour primitives are not emitted to CSS on purpose.
- Focus rings must be drawn with an offset (`outline-offset: 2px`), never flush against a brand fill.
- Desktop web controls use the `sm` size; touch Form Factors use `md`.
- After editing tokens by hand, run `tokens:check` and `tokens:build` from the Design System Folder.

## Deferred

| Item | Why deferred | When it will be picked up |
| --- | --- | --- |
| Accent role for Ember (promotions) | The contract has no accent token | When promotion components are designed |
| Dark mode launch | The Design Audit did not want it at launch; tokens support it | Product decision after launch |
| React Native tablet | Not a Form Factor | If tablet support is planned |
| `category` tokens | No hue-coded tags, avatars or charts yet | When the catalogue or charts need them |
