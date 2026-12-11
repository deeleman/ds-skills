# Eval fixtures

These files are hand-authored golden inputs. Each stands in for the output of an upstream skill, so evals can start partway through the pipeline. Each follows its skill's template exactly. Counts and ratios come from `shared/scripts/extract.mjs` and `contrast.mjs`. Cases copy them into their workspace through `scaffold.json`.

- `code-audit/fernwood.md` stands in for `/ds-audit` on `fixtures/legacy-react-app`:
  - Neutral seed #1F2328, cool.
  - All four status roles filled.
  - Off-grid spacing: 2, 6, 10, 14, 18 and 22px.
  - Near-duplicate colour clusters.
  - Link blue #1A73E8 recorded as Interaction.
  - Used by B-T3, B-E2, G-T1, G-Q1, G-Q3, G-E1, G-E3–G-E7, G-E10–G-E12 and K-T2.
- `code-audit/splashpad.md` stands in for `/ds-audit` on `fixtures/no-neutral-app`. It has no Neutral seed and no status colours. Used by G-Q4, G-E2 and G-E8.
- `identity-audit/fernwood.md` stands in for `/ds-branding` on `fixtures/brand` plus the legacy app:
  - The Brand Palette, typography and two logo versions.
  - Logo usage, with Clear space and Minimum height left as `—`.
  - Light App chrome: the Body row is all `—` and there is no Sidebar or Footer.
  - Used by every ds-generate case except G-Q1, and by every ds-catalogue and ds-components case scaffolded with a design system.
- `identity-audit/fernwood-with-voice.md` is the same file plus a `/ds-voice` section. That section carries an `EVAL-SENTINEL` line, which a `/ds-branding` rerun must leave untouched. Used by B-E3.
- `identity-audit/splashpad.md` stands in for `/ds-branding` on splashpad style notes. Its palette has no grey and it has no logo. Used by G-Q4, G-E2 and G-E8.
- `design-audit/fernwood.md` stands in for `/ds-research`. It disagrees with the Fernwood Code Audit in two places, card radius (12px against 10px) and the motion scale, to test which source wins. Used by G-E6 and G-E9.
- `design-audit/fernwood-hero.md` is `design-audit/fernwood.md` with a nine-step type scale (10, 13, 16, 20, 25, 31, 39, 49, 61px). Six sizes sit above the 16px base, one more than the heading ramp holds, so 49 and 61px both map onto `fontSize."4xl"` and the `display.xl` question recommends `Yes`. Nothing else differs. Used by G-E13.
- `identity-audit/prism.md` stands in for `/ds-branding` on the brand guide of Prism, a fictional kids' learning app. Eight subject colours are each used for text, tinted cards and buttons, so each is a Brand Hue. Coral (h 22) and Berry (h 342) sit 40° apart. Used by G-Q5 and G-E15.
- `design-audit/prism.md` is an older `/ds-research` output for Prism. It holds six hues, with Teal merged into Ocean and Berry into Grape, and records no Hue count, so `/ds-generate` must ask the Hue count question. Used by G-Q5 and G-E15.
- `brand/brand-guide-v1-2023.md` is an older Fernwood guide (Forest #2E5C4F, no Oat). It sits beside `fixtures/brand/brand-guide.md`, and the newer v2 must win. Used by B-E4.
- `brand/brand-guide-unknown-font.md` is the v2 guide with Recoleta as the headline face and no licence stated for it. Used by B-E5.
- `assets/fernwood-logo.svg` and `assets/fernwood-logo-reversed.svg` are the two wordmarks named in the Fernwood Identity Audit's Logo table. Used by B-E6 and the ds-catalogue cases.
