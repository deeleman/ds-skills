---
name: ds-component-spec
description: Write, edit or port a Component Spec, the Markdown contract for one design system component (abstract, anatomy, API, accessibility, examples, design tokens, FAQ, do's and don'ts, changelog), for web or React Native. Use when planning a new component (Button, Dialog, Tabs…) before building it, when changing the spec of an existing one, or when porting a legacy component into the design system (`/ds-component-spec port [path]`).
---

# Component Specs

Write a **Component Spec**: one Markdown file that tells an agent exactly how to build a component, and tells a person what it is for. A spec is never code. This skill writes specs only, and leaves building the component to a later step.

Each spec lives at `<DESIGN_SYSTEM_FOLDER>/src/components/<web|native>/<category>/<Name>/<Name>.spec.md`, beside the `/ds-components` primitives and never touching them. Read these before step 1:

- [references/project-context.md](references/project-context.md): the context block and the question format every question below follows.
- [references/component-categories.md](references/component-categories.md): the nine Component Categories, their folder slugs and scopes.
- [references/spec-template.md](references/spec-template.md): the spec's shape and how to write it, including what port mode adds.
- [references/example-spec.md](references/example-spec.md): a finished spec, for tone and depth. Its tokens come from a sample project; take yours from step 1's listing.
- [references/aria-patterns.md](references/aria-patterns.md): the only patterns, roles and states a spec may name.

**Port mode** turns an existing component from a legacy design system, in this codebase or another one on this machine, into a spec under this design system's tokens and folders. It runs when the skill is invoked with `port` (`/ds-component-spec port [path]`) or when the user asks to port or migrate an existing component. It adds step 2, then follows the create flow.

## Guardrails

- **Tokens are copied, never coined.** Every token a spec names appears in the `list-tokens.mjs` output for this project. A need no token meets becomes a **New Token Candidate** in the spec's Design tokens section, with the nearest existing token.
- **Roles come from [references/aria-patterns.md](references/aria-patterns.md).** On React Native, a pattern with no `role` says so in the spec.
- **Specs stay under 700 lines.** A longer draft means the component is too broad: write it whole, after confirmation, and flag it in the report with suggested splits. Leave its content as drafted.
- **Write after confirming.** Show the target path and a summary, and write once the user agrees.
- **Legacy code is read-only.** Port mode reads the legacy component and writes only the spec.

## 1. Check the foundations

1. Read the context block in `AGENTS.md`. Take `DESIGN_SYSTEM_FOLDER`, `TOKENS_PATH` (else `<DESIGN_SYSTEM_FOLDER>/src/tokens`), `TARGET_PLATFORMS`, `FORM_FACTORS` and `CODE_LANGUAGE`. This skill reads the context and writes no keys.
2. When `DESIGN_SYSTEM_FOLDER` is unset or the tokens entry (`index.ts`, else `index.js`) is missing, say a spec needs a token set to cite, and offer `/ds-generate`. Stop there.
3. Run `node <this skill>/scripts/list-tokens.mjs <tokens entry> --tier primitive,semantic,component` and keep the output: it is the full list of tokens a spec may cite. When it fails to load the tokens, report the error and offer `/ds-generate`.
4. Note whether the `/ds-components` primitives are installed (`<DESIGN_SYSTEM_FOLDER>/src/components/web/foundations/Box/Box.*` or `native/foundations/Box/Box.*`). They are `Box`, `Text` and `TextInput` in `foundations/`, and `Flex`, `Row` and `Column` in the `layout/` category folder. They are never specced: this skill leaves their folders out of every listing.
5. Get today's date from the system clock (`date +%F`); every date this skill writes is that one.

Done when the token listing is in hand, or the user has been sent to `/ds-generate`.

## 2. Read the legacy component (port mode only)

1. **The path.** Take it from the invocation, else ask for it before any other question: a file or a folder, absolute, `~`-relative or relative to the workspace. When it does not exist, say so and ask again. When it is outside the workspace, say you will only read it, then read it.
2. **The files.** From a file, read it and the files it imports with a relative path inside its own folder (CSS or SCSS modules, `*.styles.*`, StyleSheet files). From a folder, read the component file it is named after, or its `index`, and the same imports. Read stories, tests and docs beside it too: they are the best source of examples. Follow an import outside that folder (a theme, a shared helper) only to resolve a value the component uses.
3. **The values.** Run `node <this skill>/scripts/extract.mjs <each style-bearing file>`: it lists every raw colour, spacing, radius, type, shadow and motion value, with where it is used.
4. **The reading.** Note, for the draft:
   - purpose and layout: what it renders, its parts and their order;
   - API: props, their types and defaults, variants, controlled state, events;
   - styles: each value from step 3, by part, variant and state, with the role it plays (the primary fill, the disabled text);
   - accessibility as built, including what is missing (an unlabelled dialog, no focus handling);
   - framework and platform: React DOM, React Native, or something else (Vue, Angular, plain CSS);
   - the source path as the spec will show it: relative to the workspace when inside it, else `<repo folder>/<path from its git root>`, else the absolute path.
5. **Suggested answers** for step 3 and the create flow:
   - **Name:** the main export, in PascalCase.
   - **Goal:** one sentence drawn from the code.
   - **Category:** from the scope table.
   - **Target Platform:** `react-native` when it imports `react-native`, else `web`, when that platform is in `TARGET_PLATFORMS`.

Done when every file is read, every raw value is accounted for, and the suggested answers are drafted.

## 3. Choose category, platform and task

Ask these in order, each one after the previous answer. In port mode, mark the suggested answer `(Recommended)` and put it first.

1. **Category.** List the nine Component Categories from [references/component-categories.md](references/component-categories.md) as a numbered list with each scope line, and ask for a number. The question tool holds at most 3 answers, so ask this one in chat. Accept a number from 1 to 9 or a category's exact name; for anything else, say the list is fixed and ask again.
2. **Target Platform.** Offer the values in `TARGET_PLATFORMS`: `web` writes under `web/`, `react-native` under `native/`. With one value set, use it and say so. With none set, ask for one of the two. In port mode, a platform other than the legacy one is allowed: say the API and roles will be mapped to it.
3. **Task:** create a new spec (Recommended), or edit an existing one. Port mode skips this question: it creates.

Done when the category, Target Platform and task are settled. The category folder is `<DESIGN_SYSTEM_FOLDER>/src/components/<web|native>/<slug>/`.

## 4a. Create a spec

1. **Name and goal.** Ask for the component's name and, in a sentence, its goal; in port mode, offer the suggested ones. Turn the name into PascalCase (`date picker` becomes `DatePicker`).
2. **Primitive name.** When the name is `Box`, `Text`, `TextInput`, `Flex`, `Row` or `Column`, say it is a `/ds-components` primitive, which has no spec, and ask for another name.
3. **Existing folder.** When `<category folder>/<Name>/<Name>.spec.md` exists, say so and offer to edit it instead (step 4b); never overwrite it. In port mode, the reading from step 2 then feeds that edit. When the folder exists without a spec (the component's code is already there), write the spec beside that code, and read the code for the API.
4. **Category check.** When the name or goal belongs to another category by the scope table (a Tooltip under Actions), say which and why, once, and offer to switch. The user's answer stands.
5. **One follow-up round, when needed.** Ask only what the goal (or, in port mode, the legacy code) leaves open and the spec cannot be right without: interactive or static, controlled or uncontrolled, the variants it needs. Ask at most 3 questions, each with a recommended answer. Skip the round when nothing is open.
6. **Draft** from [references/spec-template.md](references/spec-template.md):
   - Frontmatter: Spec version `0.1.0`, Status `Draft`, Author and Reviewers `<TBD>`, Last updated today, the Target Platform, the category's name, and `CODE_LANGUAGE` (else the token entry's language).
   - Anatomy and examples: when the primitives are installed, build on `Box`, `Text`, `TextInput`, `Flex`, `Row` and `Column` with token-key props, never `style` or `className`, which they do not accept, nor a stylesheet: position, transitions, states, placeholder colour, values per breakpoint and container width, entrance and loop animations and a dialog's backdrop are props, and a decorative `::before` is a real `aria-hidden` element; otherwise use plain elements (`button`, `div` on web; `Pressable`, `View`, `Text` on React Native). Code is JSX that works in TypeScript and JavaScript alike; prop types are written in TypeScript notation in the API table.
   - Design tokens: look for `component.<name>` in the listing first (camelCase, `textField` for TextField). Cite component tokens, then semantic tokens, and primitives only for non-colour scales (space, size, radius, borderWidth, duration, easing, zIndex), as the token contract allows. When the component has no component token group, list `<name>.*` tokens as New Token Candidates.
   - Accessibility: pick the pattern from [references/aria-patterns.md](references/aria-patterns.md); on React Native use its `role` column. Take the touch target from `FORM_FACTORS`.
   - Changelog: one row, `0.1.0 | <today> | <TBD> | First draft.`
7. **Port mode, on top of the draft:**
   - Keep the legacy component's purpose, parts and layout; the spec is the same component in this design system.
   - **Tokens by role.** Map each legacy value to the token that plays its role (a primary fill to `bg.brand.strong`), never to the token whose value happens to be closest. A role no token covers is a New Token Candidate. Put the legacy value in the Legacy value column.
   - **API in this design system's conventions:** rename props to match them (`disabled` to `isDisabled`), and record every rename, removal, addition and changed default in the migration table.
   - **Accessibility from the pattern, not the legacy code.** Each fix is a row in the migration table ("Now traps focus and closes on Esc").
   - **Another framework or platform:** the spec is React or React Native all the same. Map what translates; note what does not (`:hover` on React Native, named slots) for the report.
   - Add the port-mode parts the template lists: the `Ported from` row, the Abstract line, the migration table, the Legacy value column, and the changelog row `0.1.0 | <today> | <TBD> | Ported from <source path>.`
8. **Confirm.** Count the draft's lines. Show the target path, the line count, a one-line summary per section, and the New Token Candidates, and ask to write it. Apply any changes the user asks for, then write.

Done when the spec is written, or the user stopped.

## 4b. Edit a spec

1. **Find the specs.** List the subfolders of the category folder that hold `<Name>/<Name>.spec.md`, as a numbered list with each spec's version and status. List subfolders without a spec separately, as "no spec yet", leaving out the primitives' folders (`Flex`, `Row` and `Column` in `layout/`). When there are no specs at all, say the category has none on this platform and offer to create one (step 4a); a "no spec yet" folder is offered as the name.
2. **Pick the spec,** then read it whole.
3. **Pick the sections** to change, as a numbered list of the nine sections, accepting several numbers. Then ask what should change and why.
4. **Apply the change** to the chosen sections, following the guardrails. Then check the sections the change touches: a new or renamed prop reaches Anatomy, examples, Accessibility and Design tokens. Propose those follow-on edits, each in one line; leave every other section exactly as it is.
5. **Version and changelog:**
   - Bump the version: **patch** for wording, examples, FAQ and Do's and Don'ts; **minor** for an added prop, variant, slot or token; **major** for a removed or renamed prop, a changed default or a changed role.
   - Set Last updated to today, and add a Changelog row: `<version> | <today> | <TBD> | <what changed, in one line>`.
   - Leave Status as it is. When it is `Approved` and the bump is minor or major, suggest moving it back to `In review` in the report.
6. **Confirm.** Show each changed section's before and after in brief, the follow-on edits, the new version and the line count, and ask to write. Write once the user agrees.

Done when the edited spec is written, or the user stopped.

## 5. Report

Report in chat, briefly:

- the spec's path, version and line count;
- the New Token Candidates, each with what it is for and the nearest existing token, as next work for `/ds-generate`;
- open questions the spec leaves for the team;
- when the spec runs over 700 lines: the component is too broad, with two or three suggested splits by part or job;
- after an edit: the bump and why, and the Status suggestion when there is one;
- after a port: the legacy files read, the accessibility fixes, and anything that did not translate to the new platform or framework.

Then name the next step: building the component from the spec (on the `/ds-components` primitives when they are installed), and reviewing the spec with the team before then. After a port, add moving the legacy component's callers over, using the migration table.
