# Interview topics

One round per topic, in this order. Each topic lists what to ask, how to pick the recommendation, and the values the answer becomes.

## 1. Platforms

Ask the Target Platforms and Form Factors round described in the project context reference. Recommend from what the user has said about the product: an app store mention means React Native; a dashboard means web on desktop.

**Becomes:** `TARGET_PLATFORMS` and `FORM_FACTORS`, plus the minimum touch target (44pt iOS, 48dp Android, 24px desktop web).

## 2. Palette

The primitive palette holds one **Neutral** and at most six **Hues**, each a ten-step family built from one seed colour. Brand colours live in the Brand Palette, apart from the hues.

1. **Neutral temperature:** cool (blue-grey), warm (brown-grey) or pure grey. Recommend the temperature that sits best with the Brand Palette.
2. **Hues:** propose a set with a role for each:
   - the feedback roles every product needs: error (red), warning (amber or orange), success (green), info (blue);
   - a hue for each brand colour that needs a full ten-step family (tints for backgrounds, shades for text), seeded with that brand colour;
   - categorical hues (tags, avatars, charts) only if the product shows categories.
   Merge roles that share a hue (a blue brand can carry info), and stay within six.
3. **Preview:** build each family with `node <this skill>/scripts/palette.mjs ramp <seed>` (add `--neutral` for the neutral) and show the user the light steps, the dark steps and any warnings. A warning means the seed cannot meet a contrast target at some step: suggest a nearby seed that does, and preview again.

**Becomes:** neutral seed and temperature; per hue a name, seed, role and its preview's anchor step and warnings.

## 3. Density

Compact (data-dense tools), comfortable (most products) or spacious (content and marketing). Recommend from the product type and Form Factors.

**Becomes:** base grid (4px), the default gap between related elements (8, 12 or 16px), the default screen inset (16, 20 or 24px on phones; 24, 32 or 48px on desktop), and control heights (32, 40 or 48px).

## 4. Shape

Sharp, soft or round. Show what each means on a button, a card and an input.

**Becomes:** the radius scale's character: sharp 0–4px, soft 4–12px, round 8–24px with pill-shaped controls; and the radius for controls, cards and sheets or dialogs.

## 5. Depth

Flat (borders separate surfaces), subtle (soft shadows on raised surfaces) or layered (clear elevation steps for cards, menus, dialogs).

**Becomes:** how many elevation levels, whether surfaces separate by border or shadow, and the default border width (1px, or hairline on React Native).

## 6. Motion

Calm, snappy or expressive. Ask too whether the product should honour reduced motion with no motion at all, or with fades only (recommend fades).

**Becomes:** duration range (calm 200–400ms, snappy 100–250ms, expressive 200–500ms with springs on React Native), the standard easing, and the reduced-motion rule.

## 7. Typography

1. **Families:** confirm the Identity Audit's families, or choose a text family and an optional display family, plus a mono family if the product shows code or tabular data.
2. **Scale:** base size (15–16px on phones, 14–16px on desktop) and ratio: tight (1.125) for dense UIs, moderate (1.2) for most products, dramatic (1.25–1.333) for editorial products.
3. **Letter spacing:** tighter for large display sizes, wider for small uppercase labels.

**Becomes:** families with fallbacks, base size, ratio, and the letter spacing rule.

## 8. References

Two or three products whose look the user wants to be near. Check each answer so far against them and raise any mismatch (spacious density against a dense reference) as a question.

**Becomes:** the references, and any answer revised after the cross-check.
