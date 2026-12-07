# Token contract

The exact shape every generated token set has. Names are fixed: a project chooses values, which groups are present where this contract says optional, and how many steps a scale has within its limits. It never renames. `validate.mjs` checks the rules marked **(validated)**; the rest are yours to keep.

## Rules

- **Three tiers.** Primitive tokens hold raw values under appearance names (`color.blue.60`, `space.md`). Semantic tokens are named for their job (`bg.brand.strong`) and reference primitives or the Brand Theme. Component tokens reference semantic tokens or non-colour scales. Each tier references only the tier below **(validated)**; app code uses semantic and component tokens only.
- **References are paths** from the tier root: `"color.gray.10"`, `"brand.color.forest"`, `"radius.md"`, `"textVariant.body.md"`. A reference object adds an Override or transparency: `{ ref: "color.white", dark: "color.gray.90" }`, `{ ref: "color.black", alpha: 0.5 }` **(validated)**.
- **Light is written, dark is derived.** Every colour reference names the light appearance; dark follows the Reversed Palette (step N becomes 110 − N, white and black swap). A `dark` key is an **Override**: use one only where the rule gives the wrong result (raised surfaces must get lighter in dark mode; brand and weak tones that come out muddy), and record why in the decisions record. A single-mode product writes light references too, and only its mode is emitted.
- **Names say what a token is for**, in the pattern `<kind>.<role>.<emphasis>`. Emphasis words: `default`, `subtle`, `strong`, `pressed`, `disabled`, `weak` for fills; `primary`, `secondary`, `tertiary`, `disabled` for text. At most four tones per bucket, `disabled` included.
- **Contrast is a gate.** Every pair in `pairs` meets its minimum in every Theme Mode **(validated)**. Disabled content is exempt and has no pair, but must still read as deliberately faded.
- **Files are erasable TypeScript**: `as const` objects, explicit `.ts` import extensions, no `enum` or `namespace`. Object keys are camelCase; scale keys are as listed below (quote `"2xl"` and friends).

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
export const primitive = { color, space, size, radius, borderWidth, fontWeight, fontSize, lineHeight, letterSpacing, shadow, duration, easing, zIndex, breakpoint } as const;
export const semantic = { bg, fg, text, border, interaction, overlay, category, textVariant, elevation, layout } as const;
export const component = { badge, tag, chip, tooltip, button, textField, segmentedControl, menu, card, toast, sheet, dialog, avatar, switch: switchToken, divider } as const;
export { pairs };
```

Leave out a group the project does not have (no `category`, no `opacity`, no `breakpoint` on a React Native-only product).

## Primitive tier

| Group | Keys | Values |
| --- | --- | --- |
| `color` | `white`, `black`, `gray` (the Neutral, always this name), up to six hues named by colour word (`red`, `orange`, `amber`, `yellow`, `lime`, `green`, `teal`, `cyan`, `blue`, `indigo`, `violet`, `purple`, `pink`, `rose`) | Each family has steps `10`…`100` (10 lightest), uppercase `#RRGGBB` **(validated: one neutral, at most six hues, steps 10–100)** |
| `space` | `none`, `xxs`, `xs`, `sm`, `md`, `lg`, `xl`, `"2xl"`, `"3xl"`, `"4xl"`, `"5xl"`, `"6xl"` | Unitless px on a 4px grid. Default 0, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 |
| `size` | `icon: { xs, sm, md, lg }`, `avatar: { sm, md, lg, xl }`, `control: { sm, md, lg }`, `touchTarget` | Unitless px. `touchTarget` is 44; the native adapter makes it 48 on Android |
| `radius` | `none`, `xs`, `sm`, `md`, `lg`, `xl`, `full` | Unitless px; `full` is 9999 |
| `borderWidth` | `hairline`, `thin`, `thick` | Unitless px: 1, 1, 2. The native adapter swaps `hairline` for `StyleSheet.hairlineWidth` |
| `fontWeight` | `regular`, `medium`, `semibold`, `bold` | 400, 500, 600, 700; only weights the brand's fonts ship |
| `fontSize` | `xs`, `sm`, `md`, `lg`, `xl`, `"2xl"`, `"3xl"`, `"4xl"` (six to eight of them) | Unitless px |
| `lineHeight` | the same keys as `fontSize` | Unitless px on the 4px grid, paired with the size of the same key |
| `letterSpacing` | `tight`, `normal`, `wide` | em strings: `"-0.02em"`, `"0em"`, `"0.04em"` |
| `shadow` | `sm`, `md`, `lg`, `xl` (as many as elevation needs) | `{ web: "<box-shadow>", native: { shadowColor, shadowOffset: { width, height }, shadowOpacity, shadowRadius, elevation } }` |
| `duration` | `fast`, `normal`, `slow` | ms numbers |
| `easing` | `standard`, `enter`, `exit` | cubic-bezier control points `[x1, y1, x2, y2]` |
| `zIndex` | `base`, `raised`, `sticky`, `overlay`, `modal`, `toast` | 0, 10, 100, 1000, 1100, 1200 |
| `breakpoint` | `tablet`, `desktop` (those in the Form Factors) | min-width px, default 768 and 1024 |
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
  neutral: { default, subtle, strong, pressed },   // page and plain surfaces
  raised: { default },                             // cards, menus, popovers: lighter in dark mode (Override)
  inverse: { default },
  brand: { strong, weak, pressed },
  info: { strong, weak }, success: { strong, weak }, warning: { strong, weak }, error: { strong, weak },
  disabled,
};
export const fg = {                                // icons and glyphs
  neutral: { default, subtle, disabled },
  inverse, brand, onBrand,
  info, success, warning, error, onStatus,         // onStatus: on any status `strong` fill
};
export const text = {
  primary, secondary, tertiary, disabled,
  inverse: { primary, secondary },
  brand, onBrand,
  info, success, warning, error, onStatus,
};
export const border = {
  neutral: { default, subtle, strong },            // strong: control boundaries (3:1)
  brand,
  info, success, warning, error,
  disabled,
};
export const interaction = {
  focusRing,
  selection,                                       // selected-row and text-selection fill
  link: { default, pressed },
  track: { on, off },                              // switch and toggle tracks
};
export const overlay = {
  scrim,                                           // { ref: "color.black", alpha: … }, behind sheets and dialogs
};
export const category = {                          // optional: tags, avatars, charts
  <hue>: { bg, fg },
};
```

**Assign by contrast, not by step number.** Step lightness varies between families near each seed, so pick the step for each token by checking its pairs, starting from these: neutral backgrounds 10–20, `strong` fills 60–70, `weak` fills 10–20, primary text 90–100, secondary text 70–80, borders 30–50. Confirm every choice with `contrast.mjs` before writing it.

### Typography

```ts
export const textVariant = {
  display: { lg, md, sm },
  title: { lg, md, sm },
  body: { lg, md, sm },
  label: { lg, md, sm },
  caption: { md },
};
// each: { fontFamily: "brand.fontFamily.<body|display>", fontWeight: "fontWeight.<…>",
//         fontSize: "fontSize.<k>", lineHeight: "lineHeight.<k>", letterSpacing: "letterSpacing.<…>" }
```

`fontSize` and `lineHeight` always use the same key.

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
| `text.onStatus` | each `bg.<status>.strong` | 4.5 |
| `fg.neutral.default`, `fg.brand`, `fg.<status>` | `bg.neutral.default` | 3 |
| `fg.onBrand` | `bg.brand.strong` | 3 |
| `fg.onStatus` | each `bg.<status>.strong` | 3 |
| `border.neutral.strong`, `border.<status>` | `bg.neutral.default` | 3 |
| `interaction.focusRing` | `bg.neutral.default`, `bg.raised.default`, `bg.brand.strong` | 3 |
| `category.<hue>.fg` | `category.<hue>.bg` | 4.5 |

## Component tier

One file per component, for these fifteen: `badge`, `tag`, `chip`, `tooltip`, `button`, `textField`, `segmentedControl`, `menu`, `card`, `toast`, `sheet`, `dialog`, `avatar`, `switch` (exported as `switchToken`, since `switch` is reserved, and keyed `switch` in `component`), `divider`. Add a component the Code Audit shows the product uses repeatedly; never drop one of the fifteen.

Each entry holds what applies of: `radius`, `height` or `size`, `paddingX`, `paddingY`, `gap`, `text` (a Text Variant), `borderWidth`, `elevation`, `layer` (a `zIndex`), `duration` and `easing`. Key by size (`sm`, `md`, `lg`) or by part (`title`, `body`, `helper`). A value that applies to one variant only goes under that variant's key. **Colours stay semantic** and are never repeated in component tokens.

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
