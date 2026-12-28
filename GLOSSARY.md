# Design System AI Kit

A set of agent skills that take a product from scattered visual decisions (or none at all) to a formal, opinionated set of design tokens, a visual catalogue and primitive layout components.

## Foundations

**Foundations**:
The complete set of design tokens a design system is built on, together with the helpers to consume them.
_Avoid_: Base styles, theme (when meaning the whole set)

**Design System Folder**:
The directory in the user's project that holds everything the kit generates for their design system.
_Avoid_: DS root, package folder

**Target Platform**:
The rendering technology the Foundations ship for: Web (React), React Native, or both.
_Avoid_: Platform (on its own), mobile (when meaning React Native)

**Form Factor**:
The screen classes the product is designed for: phone, tablet, desktop.
_Avoid_: Platform, device type

**Code Language**:
The language of the code the kit writes into the project: TypeScript (the default) or JavaScript, for projects with no TypeScript build step. It covers tokens, Brand Theme, theme runtime and components alike.
_Avoid_: Output format, flavour

## Tokens

**Design Token**:
A named design decision (a colour, a distance, a duration) stored as data so code and design share one source of truth.
_Avoid_: Variable, style constant

**Primitive Token**:
A token holding a raw value under a neutral, appearance-based name, such as `blue.60`.
_Avoid_: Reference token, base token, global token

**Semantic Token**:
A token named for the job it does, such as `bg.brand.strong`, that points at a Primitive Token and never holds a raw value.
_Avoid_: Alias token, system token

**Component Token**:
A token scoped to one component, such as `button.radius`, that points at Semantic Tokens or scale steps.
_Avoid_: Reference token, local token

**Hue**:
One of the non-neutral colour families in the primitive palette, each with up to ten steps numbered 10 to 100. There are six by default, and up to nine when the brand defines more and the user keeps them. Feedback roles (error, warning, success, info) borrow from these.
_Avoid_: Tone, colour (when meaning the family)

**Brand Hue**:
A Hue seeded by a Brand Palette colour that the product uses for text, for fills that need tints, or for interactive states. Merging one away costs the brand a colour, so `/ds-generate` and `/ds-research` ask before doing it.
_Avoid_: Brand family, brand colour (when meaning the family)

**Neutral**:
The grayscale family of the primitive palette, counted separately from the Hues. Optional: when neither the code nor the brand has a grey, the user may decline it, and a Hue then plays the neutral roles.
_Avoid_: Gray scale as a seventh hue

**Brand Palette**:
The primitive colours taken from the brand identity, sized to what the brand needs rather than to a fixed number of steps.
_Avoid_: Brand hue, accent palette

**Reversed Palette**:
The strategy where the dark theme reuses each colour family with its step order inverted: the dark value of step N is the light value of step 110 − N.
_Avoid_: Inverted theme, auto dark mode

**Override**:
A dark-theme value that deliberately departs from the Reversed Palette rule, marked as such and justified.
_Avoid_: Exception, tweak

**Core**:
The brand-agnostic part of the Foundations: the Neutral and Hue primitives, every scale, and the Semantic contract.
_Avoid_: Base theme, default theme

**Brand Theme**:
The brand-specific values (Brand Palette, font families, letter spacing) that fill the Core's Semantic contract; a second brand is a second Brand Theme, not a fork.
_Avoid_: Skin, brand override

**Text Variant**:
A named typographic style (display, title, body, label, caption) that bundles family, weight, size, line height and letter spacing.
_Avoid_: Text style, font preset

**Theme Mode**:
Light or dark: the variant a set of Semantic and Component Tokens resolves to.
_Avoid_: Color scheme, appearance

**Dependent Token**:
A Semantic or Component Token whose resolved value comes, directly or through a chain of references, from another token, so changing that token changes it too. The reverse of a reference.
_Avoid_: Child token, downstream token, consumer

## Catalogue

**Catalogue**:
The self-contained HTML page `/ds-catalogue` builds, showing every token of a set visually in every Theme Mode.
_Avoid_: Storybook, token docs, style guide

**Edit Mode**:
The catalogue served by a local server, where any token can be changed from the page, its Dependent Tokens and contrast pairs previewed, and applied edits written to the token files for `/ds-sync` to commit.
_Avoid_: Token editor, admin mode, live mode

## Components

**Primitive Component**:
One of the six token-driven components `/ds-components` installs: `Box`, `Text` and `TextInput` in the `foundations/` folder, and `Flex`, `Row` and `Column` in the `layout/` folder, under each Target Platform. The `foundations/` folder holds only these three base primitives, not the whole of the Foundations. Primitive Components have no Component Spec.
_Avoid_: Base component, atom

**State Scope**:
The element whose hover, open, selected, focus, pressed or disabled state a web `Text` follows (a `TextInput` follows only its own): the nearest `a`, `button`, `summary` or `Box` with `states`, the `Text` itself included.
_Avoid_: Group, hover parent

**Component Spec**:
A Markdown contract for one component (its purpose, anatomy, API, accessibility, design tokens and changelog), written by `/ds-component-spec` for an agent to build from and a person to review. It holds no implementation.
_Avoid_: Component doc, RFC, design doc

**Component Category**:
One of nine fixed groups a component belongs to, which also names its folder: Actions, Forms, Navigation, Feedback, Overlays, Content Display, Media, Layout, Data Visualization. Projects cannot add their own.
_Avoid_: Component type, family, group

**Port**:
Turning a legacy component, from another design system in this or another codebase, into a Component Spec under this design system's tokens and conventions, with a migration table for its callers. `/ds-component-spec port` does it; the legacy code is only read.
_Avoid_: Migrate (when meaning the spec), copy, import

**New Token Candidate**:
A design need a Component Spec has that no existing token meets, recorded in the spec with the nearest existing token instead of a made-up token name.
_Avoid_: Missing token, proposed token (when it is not yet in a spec)

## Audits

**Code Audit**:
A record of the design values an existing codebase uses today, grouped by token category.
_Avoid_: Style inventory, color audit (when it covers more than colour)

**Identity Audit**:
A record of the brand's identity, covering visual identity (palette, typography, logo, app chrome) and voice and tone.
_Avoid_: Brand audit, brand review

**App Chrome**:
The surfaces that frame an app's content (body, header, sidebar, footer) and the Brand Palette colour each one uses, as the Identity Audit records them. A value matching no Brand Palette colour is discarded.
_Avoid_: Shell, theme chrome, UI frame

**Logo Usage**:
The rules for the logo in the Identity Audit: clear space, minimum height, the logo version each surface carries, and misuse. Each rule is stated by a brand guide or inferred from the app.
_Avoid_: Logo guidelines (when meaning the file), brand mark rules

**Voice**:
The brand's personality in words, kept the same in every sentence the product writes.
_Avoid_: Tone (when meaning the constant personality), brand style

**Tone**:
How the Voice adapts to a moment of the product (a sale, an error, an empty screen) without changing personality.
_Avoid_: Mood, voice (when meaning one moment)

**Design Audit**:
A record of a greenfield product's intended look and feel and preferred colours, gathered by interviewing the user.
_Avoid_: Research notes, design brief
