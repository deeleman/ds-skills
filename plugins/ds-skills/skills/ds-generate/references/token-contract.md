# Token contract

The exact shape every generated token set has. Names are fixed: a project chooses values, which groups are present where this contract says optional, and how many steps a scale has within its limits. It never renames. `validate.mjs` checks the rules marked **(validated)**; the rest are yours to keep.

## Rules

- **Three tiers.** Primitive tokens hold raw values under appearance names (`color.blue.60`, `space.md`). Semantic tokens are named for their job (`bg.brand.strong`) and reference primitives or the Brand Theme. Component tokens reference semantic tokens or non-colour scales. Each tier references only the tier below **(validated)**; app code uses semantic and component tokens only.
- **References are paths** from the tier root: `"color.gray.10"`, `"brand.color.forest"`, `"radius.md"`, `"textVariant.body.md"`. A reference object adds an Override or transparency: `{ ref: "color.white", dark: "color.gray.90" }`, `{ ref: "color.black", alpha: 0.5 }` **(validated)**.
- **Light is written, dark is derived.** Every colour reference names the light appearance; dark follows the Reversed Palette (step N becomes 110 − N, white and black swap). Translucent references (with `alpha`, such as scrims) keep their colour, so a black scrim stays black. A `dark` key is an **Override**: use one only where the rule gives the wrong result (raised surfaces must get lighter in dark mode; brand and weak tones that come out muddy), and record why in the decisions record. A single-mode product writes light references too, and only its mode is emitted.
- **Names say what a token is for**, in the pattern `<kind>.<role>.<emphasis>`. Emphasis words: `default`, `subtle`, `strong`, `pressed`, `disabled`, `weak` for fills; `primary`, `secondary`, `tertiary`, `disabled` for text. At most four tones per bucket, `disabled` included.
- **Contrast is a gate.** Every pair in `pairs` meets its minimum in every Theme Mode **(validated)**. Disabled content is exempt and has no pair, but must still read as deliberately faded.
- **Files are erasable TypeScript**: `as const` objects, explicit `.ts` import extensions, no `enum` or `namespace`. Object keys are camelCase; scale keys are as listed below (quote `"2xl"` and friends).
- **In JavaScript** (`CODE_LANGUAGE: javascript`), every file below is `.js` instead of `.ts`. Each `X as const` becomes `/** @type {const} */ (X)`, so editors and `checkJs` keep the literal types the component props derive from, and imports use `.js` extensions. Names, shapes and values are identical: `export const space = /** @type {const} */ ({ none: 0, xs: 4 });`.

## Files

```
<DESIGN_SYSTEM_FOLDER>/
  src/tokens/                       TOKENS_PATH
    primitive/color.ts              color
    primitive/space.ts              space
    primitive/size.ts               size
    primitive/radius.ts             radius
    primitive/border-width.ts       borderWidth
    primitive/typography.ts         fontWeight, fontSize, lineHeight, letterSpacing
    primitive/shadow.ts             shadow
    primitive/motion.ts             duration, easing
    primitive/layer.ts              zIndex
    primitive/breakpoint.ts         breakpoint (web only)
    primitive/container.ts          container (optional, web only)
    primitive/opacity.ts            opacity (optional)
    semantic/color.ts               bg, fg, text, border, interaction, overlay, category
    semantic/typography.ts          textVariant
    semantic/elevation.ts           elevation
    semantic/layout.ts              layout
    semantic/pairs.ts               pairs
    component/<kebab-name>.ts       one file per component
    index.ts                        exports primitive, semantic, component, pairs
  src/brands/<brand>/index.ts       exports brand
  src/theme/                        runtime (copied from the skill's assets) and tokens.css
  dtcg/                             DTCG JSON (generated)
  scripts/tokens/                   validate and emit scripts (copied from the skill)
  docs/tokens-decisions.md          decisions record
```

`index.ts` imports every file and exports exactly:

```ts
export const primitive = { color, space, size, radius, borderWidth, fontWeight, fontSize, lineHeight, letterSpacing, shadow, duration, easing, zIndex, breakpoint, container } as const;
export const semantic = { bg, fg, text, border, interaction, overlay, category, textVariant, elevation, layout } as const;
export const component = { badge, tag, chip, tooltip, button, textField, segmentedControl, menu, card, toast, sheet, dialog, avatar, switch: switchToken, divider } as const;
export { pairs };
```

Leave out a group the project does not have (no `category`, no `opacity`, no `breakpoint` or `container` on a React Native-only product).

## Primitive tier

| Group | Keys | Values |
| --- | --- | --- |
| `color` | `white`, `black`, `gray` (the Neutral, always this name; left out only when the user declined a Neutral, and then the `neutral` semantic roles and `text` reference the substitute Hue), six hues by default and up to nine when the user keeps brand hues (see the Hue count in dimensions.md), named by colour word (`red`, `orange`, `amber`, `yellow`, `lime`, `green`, `emerald`, `teal`, `cyan`, `sky`, `blue`, `indigo`, `violet`, `purple`, `pink`, `rose`, `brown`), never by brand or role. When two families would share a word, give one the neighbouring word (`green` and `emerald`) | Each family has steps `10`…`100` (10 lightest), uppercase `#RRGGBB` **(validated: at most one neutral, warning when there is none; at most nine hues, a warning above six; steps 10–100)** |
| `space` | `none`, `xxs`, `xs`, `sm`, `md`, `lg`, `xl`, `"2xl"`, `"3xl"`, `"4xl"`, `"5xl"`, `"6xl"` | Unitless px on a 4px grid. Default 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 |
| `size` | `icon: { xs, sm, md, lg }`, `avatar: { sm, md, lg, xl }`, `control: { xs, sm, md, lg }`, `touchTarget` | Unitless px. `control.xs` is for compact elements (badges, tags, chips). Control heights are visual: on touch Form Factors a control smaller than `touchTarget` extends its hit area to it (`hitSlop` on React Native, padding or a pseudo-element on web). `touchTarget` is 44; the native adapter makes it 48 on Android |
| `radius` | `none`, `xs`, `sm`, `md`, `lg`, `xl`, `full` | Unitless px; `full` is 9999 |
| `borderWidth` | `hairline`, `thin`, `thick`, optional `heavy` | Unitless px: 1, 1, 2, and 3–4 for accent bars. The native adapter swaps `hairline` for `StyleSheet.hairlineWidth` |
| `fontWeight` | `regular`, `medium`, `semibold`, `bold` | 400, 500, 600, 700; the weights any brand family ships. A Text Variant uses only weights its own family ships |
| `fontSize` | `sm`, `md`, `lg`, `xl`, `"2xl"` always; `xs`, `"3xl"`, `"4xl"`, `"5xl"` as needed | Unitless px; `md` is the body size. Sizes need not sit on the grid (15px is fine) |
| `lineHeight` | the same keys as `fontSize` | Unitless px on the 4px grid, paired with the size of the same key |
| `letterSpacing` | `tight`, `normal`, `wide` | em strings; defaults `"-0.02em"`, `"0em"`, `"0.04em"`, replaced by the audit's values when it has them |
| `shadow` | `sm`, `md`, `lg`, `xl` (as many as elevation needs) | `{ web: "<box-shadow>", native: { shadowColor, shadowOffset: { width, height }, shadowOpacity, shadowRadius, elevation } }` |
| `duration` | `fast`, `normal`, `slow` | ms numbers |
| `easing` | `standard`, `enter`, `exit` | cubic-bezier control points `[x1, y1, x2, y2]` |
| `zIndex` | `base`, `raised`, `sticky`, `overlay`, `modal`, `toast` | 0, 10, 100, 1000, 1100, 1200 |
| `breakpoint` | `tablet`, `desktop` (those in the Form Factors) | min-width px, default 768 and 1024 |
| `container` | `sm`, `md`, `lg` | min-width px of a `container` Box, for components that respond to the space they are given and not to the screen. Optional, web only: default 320, 480 and 640 |
| `opacity` | named for the use (`disabled`) | 0–1. Optional: "no opacity tokens" is a valid outcome |

Font families are not primitives: they belong to the Brand Theme.

## Brand Theme

`src/brands/<brand>/index.ts`, with `<brand>` the brand name in kebab-case:

```ts
export const brand = {
  name: "fernwood",
  color: {
    forest: { light: "#2F5D50", dark: "#A4C7BB" }, // swaps per mode
    cream: { light: "#F6F1E7", dark: "#1A3A31" },
    ember: "#C8553D",                             // same in both modes
  },
  fontFamily: {
    body: ["Inter", "system-ui", "sans-serif"],   // required
    display: ["Fraunces", "Georgia", "serif"],    // optional
    mono: ["JetBrains Mono", "ui-monospace", "monospace"], // optional
  },
} as const;
```

Colour names are the brand's own names in camelCase. A brand colour that carries text or surfaces in dark mode needs a `{ light, dark }` pair; take the dark value from the matching hue family where one exists, and check its pairs.

## Semantic tier

### Colour

```ts
export const bg = {
  neutral: { default, subtle, strong, pressed },   // default: page; subtle: secondary surfaces; strong: emphasised neutral fill (secondary button, selected tab); pressed: pressed neutral surfaces. May reference Brand Palette surface colours
  raised: { default },                             // cards, menus, popovers: lighter in dark mode (Override)
  inverse: { default },
  brand: { strong, weak, pressed },
  accent: { strong, weak },                        // optional: a brand accent colour (promotions, highlights)
  info: { strong, weak }, success: { strong, weak }, warning: { strong, weak }, error: { strong, weak },
  disabled,
};
export const fg = {                                // icons and glyphs
  neutral: { default, subtle, disabled },
  inverse, brand, onBrand, accent,                 // accent: optional, with bg.accent
  info, success, warning, error, onStatus,         // onStatus: on any status `strong` fill
};
export const text = {
  primary, secondary, tertiary, disabled,
  inverse: { primary, secondary },
  brand, onBrand, accent, onAccent,                // accent and onAccent: optional, with bg.accent
  info, success, warning, error, onStatus,
  onWarning,                                       // optional: when bg.warning.strong needs dark text
};
export const border = {
  neutral: { default, subtle, strong },            // strong: control boundaries (3:1)
  brand,
  info, success, warning, error,
  disabled,
};
export const interaction = {
  focusRing,                                       // drawn with a 2px offset in the surface colour, so it only meets the surfaces around controls
  selection,                                       // selected-row and text-selection fill
  link: { default, pressed },
  track: { on, off },                              // switch and toggle tracks
};
export const overlay = {
  scrim,                                           // { ref: "color.black", alpha: … }, behind sheets and dialogs
};
export const category = {                          // optional: tags, avatars, charts
  <name>: { bg, fg },                              // named for what the category means (lightRoast) when the set is fixed, else by hue
};
```

**Assign by contrast, not by step number.** Step lightness varies between families near each seed, and a family's contrast guarantees hold against its own step 10 and step 100 only, not against brand surfaces or other families. Pick the step for each token by checking its pairs, starting from these: neutral backgrounds 10–20, `strong` fills 60–70, `weak` fills 10–20, primary text 90–100, secondary text 70–80, borders 30–50. A family whose `palette.mjs` warnings say step 50 is too light for dark-mode text uses step 40 where dark text needs it.

### Typography

```ts
export const textVariant = {
  display: { xl, lg, md, sm },                     // xl optional, hero type only
  title: { lg, md, sm },
  body: { lg, md, sm },
  label: { lg, md, sm },
  caption: { md },
};
// each: { fontFamily: "brand.fontFamily.<body|display>", fontWeight: "fontWeight.<…>",
//         fontSize: "fontSize.<k>", lineHeight: "lineHeight.<k>", letterSpacing: "letterSpacing.<…>" }
```

`fontSize` and `lineHeight` always use the same key.

`display.xl` is the one optional Text Variant, for hero and marketing type. It exists only when the user answers the `display.xl` question in [dimensions.md](dimensions.md) with `Yes`, and it takes `fontSize."5xl"`; without it the token set has no `"5xl"` size or line height either. Every other variant and size key is fixed.

### Elevation and layout

```ts
export const elevation = { raised, overlay, modal };   // each references a shadow.*; a flat product has overlay and modal only
export const layout = {
  screenInset: { phone, tablet, desktop },              // the Form Factors present; each references a space.*
  gutter: { phone, tablet, desktop },
  stackGap, sectionGap,
};
```

### Pairs

`pairs` lists every pair `validate.mjs` checks. Include at least, for every token present:

| Foreground | Background | Min |
| --- | --- | --- |
| `text.primary`, `text.secondary`, `text.tertiary` | `bg.neutral.default`, `bg.neutral.subtle`, `bg.raised.default` | 4.5 |
| `text.inverse.primary`, `text.inverse.secondary` | `bg.inverse.default` | 4.5 |
| `text.brand`, `interaction.link.default` | `bg.neutral.default` | 4.5 |
| `text.onBrand` | `bg.brand.strong` | 4.5 |
| `text.<status>` | `bg.<status>.weak`, `bg.neutral.default` | 4.5 |
| `text.onStatus` | each `bg.<status>.strong` (but `bg.warning.strong` when `text.onWarning` exists) | 4.5 |
| `text.onWarning` | `bg.warning.strong` | 4.5 |
| `text.accent` | `bg.neutral.default` | 4.5 |
| `text.onAccent` | `bg.accent.strong` | 4.5 |
| `fg.neutral.default`, `fg.brand`, `fg.<status>` | `bg.neutral.default` | 3 |
| `fg.onBrand` | `bg.brand.strong` | 3 |
| `fg.onStatus` | each `bg.<status>.strong` | 3 |
| `border.neutral.strong`, `border.<status>` | `bg.neutral.default` | 3 |
| `interaction.focusRing` | `bg.neutral.default`, `bg.raised.default` | 3 |
| `category.<hue>.fg` | `category.<hue>.bg` | 4.5 |

## Component tier

One file per component, for these fifteen: `badge`, `tag`, `chip`, `tooltip`, `button`, `textField`, `segmentedControl`, `menu`, `card`, `toast`, `sheet`, `dialog`, `avatar`, `switch` (exported as `switchToken`, since `switch` is reserved, and keyed `switch` in `component`), `divider`. Add a component the codebase has as its own file and uses in several places (look in its components folders); never drop one of the fifteen.

Each entry holds what applies of: `radius`, `height`, `width` or `size`, `paddingX`, `paddingY`, `gap`, `text` (a Text Variant), `borderWidth`, `elevation`, `layer` (a `zIndex`), `duration` and `easing`. Key by size (`sm`, `md`, `lg`) or by part (`title`, `body`, `helper`). A value that applies to one variant only goes under that variant's key. **Colours stay semantic** and are never repeated in component tokens.

```ts
export const button = {
  radius: "radius.md",
  height: { sm: "size.control.sm", md: "size.control.md", lg: "size.control.lg" },
  paddingX: { sm: "space.md", md: "space.lg", lg: "space.xl" },
  gap: "space.xs",
  text: { sm: "textVariant.label.sm", md: "textVariant.label.md", lg: "textVariant.label.lg" },
  borderWidth: "borderWidth.thin",
  duration: "duration.fast",
  easing: "easing.standard",
} as const;
```
