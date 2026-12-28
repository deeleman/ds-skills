# ds-skills

## 1.4.0

### Minor Changes

- [#65](https://github.com/deeleman/ds-skills/pull/65) [`78dbc09`](https://github.com/deeleman/ds-skills/commit/78dbc091659acfab307216797118b369af63b8fd) Thanks [@deeleman](https://github.com/deeleman)! - feat: animations, container widths and dialog backdrops, with no CSS to write
  
  - On the web, `Box`, `Flex`, `Row`, `Column` and `TextInput` take `animation`: an entrance (`fadeIn`, `slideUp`, `slideDown`, `scaleIn`), timed by your tokens, or a loop (`spin`, `pulse`). It respects reduced motion.
  - `container` on a `Box`, `Flex`, `Row` or `Column` lets what is inside respond to its width: `direction={{ base: "column", containerMd: "row" }}`. The widths are a new optional token group, `primitive.container`, which `/ds-generate` writes for web.
  - `backdrop="scrim"` colours the area behind a `dialog` or popover, from the `overlay` tokens.
  - Run `/ds-generate` to add the container widths, then `/ds-components` to get the props and the `tokens.css` switches they need.

## 1.3.0

### Minor Changes

- [#63](https://github.com/deeleman/ds-skills/pull/63) [`eb3516a`](https://github.com/deeleman/ds-skills/commit/eb3516af1dabf665ca87f48eb7ccd2d33527ec3b) Thanks [@deeleman](https://github.com/deeleman)! - feat: no CSS to write, a TextInput primitive, and refs on React 18
  
  - `/ds-components` installs a sixth component, `TextInput`, for web and React Native: a text field with a Text Variant, a text colour and a `placeholderColor`.
  - The components take `position`, `inset`, `top`, `right`, `bottom`, `left`, `zIndex` and `overflow`. On the web they also take `transition` and `hide`, and a value per breakpoint: `padding={{ base: "md", desktop: "xl" }}`.
  - `ref` reaches the element on every component. On React 18 it was dropped, and on React Native the types rejected it.
  - `tokens.css` gains a pair of switches per breakpoint. Run `/ds-components` again to get all of this: it offers to update the script that writes them.

## 1.2.0

### Minor Changes

- [#58](https://github.com/deeleman/ds-skills/pull/58) [`300226e`](https://github.com/deeleman/ds-skills/commit/300226e428a0a721073ef96fa43a984ec8edbdd9) Thanks [@deeleman](https://github.com/deeleman)! - feat: text that changes colour and underline by state
  
  The web `Text` now takes `states`, so a label can change colour or underline when its button or link is hovered, open, selected, focused, pressed or disabled: `<Text states={{ hover: { color: "onBrand" } }}>`. `Box`, `Flex`, `Row` and `Column` gain a `selected` state. On both platforms, `Text` gains an `underline` prop and the `link` and `linkPressed` colours. Run `/ds-components` again to get them, `states.css` included.

## 1.1.0

### Minor Changes

- [#54](https://github.com/deeleman/ds-skills/pull/54) [`6e769aa`](https://github.com/deeleman/ds-skills/commit/6e769aaadeea74737155412254f7681c4d170734) Thanks [@deeleman](https://github.com/deeleman)! - feat: precise types for the values `useTheme()` returns
  
  Semantic and component values used to share one broad type, so `backgroundColor: theme.semantic.bg.raised.default` needed a cast. Each value now has the type its token resolves to: colours are strings, spacing and sizes numbers, elevation a shadow per platform, and Text Variants an object of font values. Nothing changes at runtime. Run `/ds-generate` again to get the new types.

## 1.0.0

### Major Changes

- [#48](https://github.com/deeleman/ds-skills/pull/48) [`c9af452`](https://github.com/deeleman/ds-skills/commit/c9af452a09f9b16072567e50290849371f63bd4c) Thanks [@deeleman](https://github.com/deeleman)! - feat!: the primitive components no longer accept `style` or `className`
  
  `Box`, `Text`, `Flex`, `Row` and `Column` are now styled through token props only, on the web and React Native. `style` and `className` are type errors, and are dropped at runtime for untyped code. Run `/ds-components` again to get it: it lists the uses it finds in your project first. Replace a missing value with a new token (`/ds-generate`), and a property the props do not cover with a design system component that renders its own element.

## 0.11.0

### Minor Changes

- [#46](https://github.com/deeleman/ds-skills/pull/46) [`fa62774`](https://github.com/deeleman/ds-skills/commit/fa62774c89d46382252fc6766deb583adb573f78) Thanks [@deeleman](https://github.com/deeleman)! - feat: `states` prop on the web `Box`
  
  The web `Box`, `Flex`, `Row` and `Column` that `/ds-components` installs now take a `states` prop: token styles for `hover`, `open`, `focusVisible`, `pressed` and `disabled`, with an opt-in token focus ring. Run `/ds-components` again to get it, and import `<package>/components/states.css` once in the app. React Native is unchanged.

## 0.10.0

### Minor Changes

- [#36](https://github.com/deeleman/ds-skills/pull/36) [`9cc0afd`](https://github.com/deeleman/ds-skills/commit/9cc0afd9d4606f092cd71773007ee9fe6e8d9280) Thanks [@deeleman](https://github.com/deeleman)! - feat: primitive components live in `foundations/` and `layout/` folders
  
  `/ds-components` now installs `Box` and `Text` in `components/<web|native>/foundations/` and `Flex`, `Row` and `Column` in `components/<web|native>/layout/`, one folder per component, with `Row` and `Column` split out of `Flex` into their own files. Imports from the `./components` entry are unchanged. `/ds-component-spec` finds the primitives in their new place, and never lists them or writes a spec for them.

## 0.9.0

### Minor Changes

- [#32](https://github.com/deeleman/ds-skills/pull/32) [`41547f8`](https://github.com/deeleman/ds-skills/commit/41547f8e887bfec2f737769f28037ec4ebc46450) Thanks [@deeleman](https://github.com/deeleman)! - feat: catalogue sidebar with the brand masthead, and chrome that stands out from the page
  
  The catalogue's sidebar now runs the full height of the page on the left, with the logo (or brand name) and a "Design Tokens Catalogue" tagline at its top. The header holds only the mode switch and the Edit Mode toggle, leaving more room for the tokens. The header keeps its raised surface colour from the tokens. The sidebar takes the app's secondary surface colour; when that blends into the page, it takes the weak brand fill, or else a soft tint of the brand hue, always keeping text readable.

### Patch Changes

- [#32](https://github.com/deeleman/ds-skills/pull/32) [`e28cda4`](https://github.com/deeleman/ds-skills/commit/e28cda4101b7f14bb95800d93a9b1e9a979c4c86) Thanks [@deeleman](https://github.com/deeleman)! - fix: catalogue section titles no longer hide under the sticky header when you jump to them from the table of contents

## 0.8.0

### Minor Changes

- [#32](https://github.com/deeleman/ds-skills/pull/32) [`41547f8`](https://github.com/deeleman/ds-skills/commit/41547f8e887bfec2f737769f28037ec4ebc46450) Thanks [@deeleman](https://github.com/deeleman)! - feat: catalogue sidebar with the brand masthead, and chrome that stands out from the page
  
  The catalogue's sidebar now runs the full height of the page on the left, with the logo (or brand name) and a "Design Tokens Catalogue" tagline at its top. The header holds only the mode switch and the Edit Mode toggle, leaving more room for the tokens. The header keeps its raised surface colour from the tokens. The sidebar takes the app's secondary surface colour; when that blends into the page, it takes the weak brand fill, or else a soft tint of the brand hue, always keeping text readable.

### Patch Changes

- [#32](https://github.com/deeleman/ds-skills/pull/32) [`e28cda4`](https://github.com/deeleman/ds-skills/commit/e28cda4101b7f14bb95800d93a9b1e9a979c4c86) Thanks [@deeleman](https://github.com/deeleman)! - fix: catalogue section titles no longer hide under the sticky header when you jump to them from the table of contents

## 0.7.0

### Minor Changes

- [#30](https://github.com/deeleman/ds-skills/pull/30) [`cbc5a99`](https://github.com/deeleman/ds-skills/commit/cbc5a9996a7b5e9a400f91ce293ca968236cda15) Thanks [@deeleman](https://github.com/deeleman)! - feat: port legacy components into Component Specs with /ds-component-spec port
  
  `/ds-component-spec port <path>` reads a component from a legacy design system, in this codebase or another one, and specs it for this design system. It suggests the name, goal, category and Target Platform from the code. Legacy values map to tokens by role, or become New Token Candidates. Props follow this design system's conventions, and accessibility follows the WAI-ARIA pattern. A migration table records every change for the component's callers. The legacy code is only read.

- [#30](https://github.com/deeleman/ds-skills/pull/30) [`796a1ff`](https://github.com/deeleman/ds-skills/commit/796a1ff2bae9ee79e2b25a399d3c62baa1de4855) Thanks [@deeleman](https://github.com/deeleman)! - feat: spec components before building them, with /ds-component-spec
  
  The new `/ds-component-spec` skill writes a Component Spec: one Markdown contract per component, at `src/components/<web|native>/<category>/<Name>/<Name>.spec.md`. It asks for one of nine fixed Component Categories, the Target Platform, and whether to create or edit a spec. A spec has a frontmatter table and nine sections: abstract, anatomy, API, accessibility, more examples, design tokens, quick FAQ, do's and don'ts, and changelog.
  
  Every token a spec names comes from the project's token set, through the new `list-tokens.mjs` script. A need no token meets is listed as a New Token Candidate. Roles come from the WAI-ARIA Authoring Practices, mapped to React Native's `role` values where they exist. Editing a spec bumps its version by the size of the change and adds a changelog row. A spec over 700 lines is flagged as too broad. The skill never writes component code.

## 0.6.0

### Minor Changes

- [#28](https://github.com/deeleman/ds-skills/pull/28) [`945f70d`](https://github.com/deeleman/ds-skills/commit/945f70d83812a9799731c31389110eeb22b3622a) Thanks [@deeleman](https://github.com/deeleman)! - feat: edit tokens from the catalogue, and commit them with /ds-sync
  
  `/ds-catalogue` can now serve the catalogue in Edit Mode, from a local zero-dependency Node server. An "Edit tokens" toggle in the header turns every token on the page into an editor: a colour picker for primitive and Brand colours, a number for scales, and the allowed targets for Semantic and Component Tokens. Before anything is applied, the overlay lists every Dependent Token and contrast pair the edit moves, per Theme Mode, and the page previews it live. Apply writes only the edited literals to the TypeScript or JavaScript token files, runs `tokens:build` and rebuilds the catalogue. An edit that breaks a contrast pair needs a second confirmation. The static page opened from disk is unchanged.
  
  The new `/ds-sync` skill commits token changes on a branch of their own. When the repository has a remote, it also pushes them and opens a pull request. The pull request tables every changed token, Dependent Token and contrast pair, before and after, and flags pairs below the contract minimum.

## 0.5.0

### Minor Changes

- [#25](https://github.com/deeleman/ds-skills/pull/25) [`8cdc541`](https://github.com/deeleman/ds-skills/commit/8cdc541cd1af0e43618a3a1de0e445ead419e1c1) Thanks [@deeleman](https://github.com/deeleman)! - feat: generate tokens, theme runtime and components in JavaScript
  
  `/ds-generate` now asks for the Code Language in its setup round, TypeScript or JavaScript, so projects without TypeScript get code they can use with no build step. TypeScript is recommended. JavaScript is recommended for an existing codebase with no `tsconfig.json` and no `typescript` dependency, and on a re-run the existing tokens' language is recommended. The answer is recorded as `CODE_LANGUAGE`.
  
  In JavaScript, token files and the Brand Theme are `.js` with `/** @type {const} */`. The theme runtime and components ship as `.js` and `.jsx` with `.d.ts` files beside them, so editors and `checkJs` still type-check token props. The scaffold writes `jsconfig.json` instead of `tsconfig.json`. `/ds-components` installs the JavaScript set and `/ds-catalogue` builds from `index.js`. When `CODE_LANGUAGE` is unset, both infer it from the token entry.

- [#25](https://github.com/deeleman/ds-skills/pull/25) [`ce1b9bd`](https://github.com/deeleman/ds-skills/commit/ce1b9bdc911c7b2df89d00b14ecdb84984a3c403) Thanks [@deeleman](https://github.com/deeleman)! - feat(ds-generate): ask whether to add a `display.xl` Text Variant
  
  At the typography dimension `/ds-generate` now asks whether the token set should carry a `display.xl` Text Variant for hero type, recommending `No`. A `Yes` adds `display.xl` along with `fontSize."5xl"` and `lineHeight."5xl"`; a `No` changes nothing, so the default token set is unchanged. The recommendation flips to `Yes` when two or more of the audit's sizes map onto `fontSize."4xl"`, meaning `display.lg` is being asked to carry both a page heading and a hero. A re-run that already has `display.xl`, or whose decisions record settles it, does not ask again.

- [#25](https://github.com/deeleman/ds-skills/pull/25) [`924e57b`](https://github.com/deeleman/ds-skills/commit/924e57b5f31efc359b1fc1075de0b0e9245a4227) Thanks [@deeleman](https://github.com/deeleman)! - feat(ds-generate, ds-research): keep Brand Hues beyond six, up to nine
  
  The palette still holds six Hues by default. When reaching six would merge away a Brand Hue, meaning a brand colour the product uses for text, tinted fills or interactive states, `/ds-generate` and `/ds-research` now ask. The recommended answer keeps the Brand Hues, at most nine in all. The other answer merges to six and names each pair. Legacy-only excess still merges without asking. `validate.mjs` now fails above nine hues and warns for seven to nine. Brand Hues never move to satisfy the 30° spacing rule.

## 0.4.0

### Minor Changes

- [#22](https://github.com/deeleman/ds-skills/pull/22) [`a60a507`](https://github.com/deeleman/ds-skills/commit/a60a5077e0375c049f5f3086461c8ec2e64400b4) Thanks [@deeleman](https://github.com/deeleman)! - `/ds-branding` now records two more parts of the Visual identity: the **App chrome** (the Brand Palette colour each app surface uses for its body, header, sidebar and footer, in light and, when the app has one, dark) and **Logo usage** (clear space, minimum height, the logo version per surface and misuse, each marked stated or inferred). Values that match no Brand Palette colour are discarded.
  
  `/ds-catalogue` adds an App shell section that previews the app's chrome with its logo placed as the Logo usage guidance says, and places the logo in the page header and footer. `--logo` now repeats, one file per logo version.

## 0.3.0

### Minor Changes

- [#20](https://github.com/deeleman/ds-skills/pull/20) [`fefef56`](https://github.com/deeleman/ds-skills/commit/fefef567e92a1a275f785e8f8878ca7933a41936) Thanks [@deeleman](https://github.com/deeleman)! - `/ds-audit` finds the colours the app uses for info, error, warning and success, and records them in a new Status colours section of `CODE_AUDIT.md`: the solid fill, pale background, text, border and text on the fill for each role, with the hue each borrows from. A role the code has no colour for is marked `None found`, not invented.

## 0.2.0

### Minor Changes

- [#18](https://github.com/deeleman/ds-skills/pull/18) [`4520cd1`](https://github.com/deeleman/ds-skills/commit/4520cd1e397dd209b97a8ac47c6aac61d1110b9f) Thanks [@deeleman](https://github.com/deeleman)! - The Neutral is optional. `/ds-audit` records the grey that can seed it (the extractor's new `neutralSeed`), or that the code has none. When neither the code nor the brand has a grey, `/ds-generate` asks whether to add a Neutral, tinted from a brand colour or pure gray, or to let a Hue take its place. `/ds-catalogue` names the substitute.

## 0.1.2

### Patch Changes

- [#16](https://github.com/deeleman/ds-skills/pull/16) [`9daf897`](https://github.com/deeleman/ds-skills/commit/9daf8977f05b2915073cfbf27d2fd255725d6259) Thanks [@deeleman](https://github.com/deeleman)! - Skills ask every question in one shape: a `[❓] QUESTION -` prefix, at most 3 answers with the recommended one first and marked `(Recommended)`, plus a free-text answer.

## 0.1.1

### Patch Changes

- [#12](https://github.com/deeleman/ds-skills/pull/12) [`feacc42`](https://github.com/deeleman/ds-skills/commit/feacc42d2683366b5359120ca1252a6518a75b30) Thanks [@deeleman](https://github.com/deeleman)! - `/ds-audit` no longer classes pale tints (a cream surface, status backgrounds) as neutrals: the extractor hints each colour's family from the greys' shared undertone, and `/ds-generate` never seeds a hue family from a tint.

## 0.1.0

### Minor Changes

- [#3](https://github.com/deeleman/ds-skills/pull/3) [`1318574`](https://github.com/deeleman/ds-skills/commit/13185740341e8b29c7f7380e9ee33de9de0d7b0a) Thanks [@deeleman](https://github.com/deeleman)! - Add the discovery skills: `/ds-audit` inventories an existing codebase into `CODE_AUDIT.md`, `/ds-branding` captures the brand's visual identity into `IDENTITY_AUDIT.md`, and `/ds-research` interviews you about a greenfield product into `DESIGN_AUDIT.md`. All three record their settings in the `AGENTS.md` context block.

- [#5](https://github.com/deeleman/ds-skills/pull/5) [`2a7e92c`](https://github.com/deeleman/ds-skills/commit/2a7e92cb35f00d5da8af9ac541320e344a1d7335) Thanks [@deeleman](https://github.com/deeleman)! - Add `/ds-catalogue`: builds a self-contained HTML catalogue of every token (colour families, semantic colours, contrast pairs, scales, typography, elevation, motion, component tokens, Voice & tone and the decisions record) in every Theme Mode, styled with the project's own tokens. Adds the `build-catalogue` and `markdown` scripts.

- [#6](https://github.com/deeleman/ds-skills/pull/6) [`c3bdca6`](https://github.com/deeleman/ds-skills/commit/c3bdca6db1c24e53b78ee2240ad380f5016e6835) Thanks [@deeleman](https://github.com/deeleman)! - Add `/ds-components`: installs Box, Text, Flex, Row and Column for React DOM and React Native, with props that accept the project's design tokens only, typed from its token files. Adds a contract-conformant example design system under `fixtures/design-system`.

- [#10](https://github.com/deeleman/ds-skills/pull/10) [`f140017`](https://github.com/deeleman/ds-skills/commit/f140017cc38ddd1bb5d7a687ec5df2e86722e215) Thanks [@deeleman](https://github.com/deeleman)! - Add `/ds-foundations`: runs the whole sequence for an existing codebase (audit, branding, generate) or a greenfield product (branding, research, generate), then the catalogue and optionally the primitive components, with a checkpoint after each step. It finds what earlier runs did, flags stale steps and resumes where it stopped.

- [#4](https://github.com/deeleman/ds-skills/pull/4) [`783d4ba`](https://github.com/deeleman/ds-skills/commit/783d4ba6edfeb4f4f8cd7791742e766fb6fadcd6) Thanks [@deeleman](https://github.com/deeleman)! - Add `/ds-generate`: turns the audits into an opinionated three-tier token set in TypeScript with a Brand Theme, light and dark themes, a theme runtime for React and React Native, CSS custom properties and DTCG JSON, validated for contrast and tier rules. Adds the `emit-css` script and platform-composite shadow tokens.

- [#6](https://github.com/deeleman/ds-skills/pull/6) [`ba8d4db`](https://github.com/deeleman/ds-skills/commit/ba8d4dbb6dd133434f1899c69dec973ae790e920) Thanks [@deeleman](https://github.com/deeleman)! - Add `/ds-voice`: captures the brand's voice, tone per moment and copywriting rules (mechanics, word list, UI copy patterns, examples) from guides, sites and product copy, or from an interview, into the Voice & tone section of `IDENTITY_AUDIT.md`, and offers to rebuild the catalogue with it.

- [#1](https://github.com/deeleman/ds-skills/pull/1) [`e3c1ada`](https://github.com/deeleman/ds-skills/commit/e3c1adae32c85ed01ab9d768e6bd4f6269c12f46) Thanks [@deeleman](https://github.com/deeleman)! - Scaffold the plugin: marketplace and plugin manifests, release and check workflows, contributor docs and audit fixtures.

- [#2](https://github.com/deeleman/ds-skills/pull/2) [`da17108`](https://github.com/deeleman/ds-skills/commit/da17108bcfe864a1efb26348245ed21bceced5d0) Thanks [@deeleman](https://github.com/deeleman)! - Add the shared, dependency-free scripts the skills run: colour maths, palette generation with solved contrast targets and Reversed Palette twins, WCAG contrast checks, codebase value extraction, token set validation and DTCG 2025.10 emission.
