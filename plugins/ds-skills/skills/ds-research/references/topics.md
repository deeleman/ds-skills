# Interview topics

One round per topic, in this order. Each topic lists what to ask, how to pick the recommendation, and the values the answer becomes.

## 1. Platforms

1. Ask the Target Platforms and Form Factors round described in the project context reference. Recommend from what the user has said about the product: an app store mention means React Native; a dashboard means web on desktop; a product with both an app and a website gets both platforms, each with its own Form Factors.
2. Ask whether the product will ship a dark mode. Recommend yes for apps used in the evening or for long sessions. `/ds-generate` makes the final call; record the preference.

**Becomes:** `TARGET_PLATFORMS`, `FORM_FACTORS` (per platform when there are two), the minimum touch target per platform and Form Factor, and the dark mode preference.

## 2. Palette

The primitive palette holds one **Neutral** and six **Hues** by default (nine at most, see Hue count below), each a ten-step family built from one seed colour. Brand colours live in the Brand Palette; a hue family exists for a brand colour only when the product needs its tints and shades.

1. **Neutral temperature:** cool (blue-grey), warm (brown-grey) or pure grey. Recommend the temperature that sits best with the Brand Palette. Only the seed's hue matters: neutral families keep almost no chroma, so pick any colour with the right hue as the seed (a brand surface colour is a good one).
2. **Hues:** propose a set with a role for each, within six unless the Hue count below allows more:
   - **Feedback:** error (red), warning (amber or orange), success (green), info (blue). Keep each feedback hue apart from the brand's primary colour: a green primary button must not read as "success". Share a hue only when six would otherwise be exceeded, and say so.
   - **Brand:** a family for each brand colour the product uses for text, for fills that need lighter tints (selected rows, badges), or for interactive states (a **Brand Hue**). Seed it with that brand colour. Brand colours used only as single values (a surface colour, a hover shade the brand defines) stay in the Brand Palette without a family.
   - **Categories:** extra hues for tags, avatars or charts, only if the product shows categories.
   - **Hue count:** when more than six families remain after feedback roles share and category hues are dropped, and reaching six would merge a Brand Hue, ask:
     1. Ask `[❓] QUESTION - The brand defines <n> hues, but the palette holds six. Keep them?`
     2. Offer `(Recommended) Keep the Brand Hues: <count> families (<names>)`. That is the smallest count that keeps every Brand Hue.
     3. Offer `Merge to six`, naming each merged pair.

     Never offer more than nine. When the Brand Hues alone need more, merge the closest brand pair until nine remain, and say so. Record the answer under Palette, so `/ds-generate` does not ask again.
3. **Preview:** build each family with `node <this skill>/scripts/palette.mjs ramp "<seed>"` (add `--neutral` for the neutral). Show the user, per family, the seed's hue angle, the ten light steps, the ten dark steps and any warnings; leave out the rest of the output. Then check:
   - **Warnings:** a seed that cannot meet a contrast target, or with nearly identical neighbouring steps. Suggest a nearby seed without the warning, and preview again.
   - **Hue spacing:** families whose `hue` values sit less than 30° apart (an orange accent next to an error red) read as the same colour. The brand colour keeps its hue: move the other seed away from it (an error red towards crimson, below hue 20, when the brand accent is orange), and preview again. Two Brand Hues less than 30° apart are both kept and recorded under Open questions. When no seed far enough away still reads as its role, keep the closest one that does, and record the pair under Open questions so `/ds-generate` keeps the two apart in lightness and never puts them side by side.

**Becomes:** neutral seed and temperature; per hue a name, seed, hue angle, roles, anchor step, the ten light and ten dark steps, and any warning that remains with the reason it was accepted.

## 3. Density

Compact (data-dense tools), comfortable (most products) or spacious (content and editorial products). This is the density of the product's interface; when a marketing site wants more room than the product, record it as a note for page layouts rather than a second density.

**Becomes:** base grid (4px); the default gap between related elements (compact 8px, comfortable 12px, spacious 16px); the default screen inset per Form Factor (phone 16, 20 or 24px; tablet 24 or 32px; desktop 24, 32 or 48px); and the default control height per Form Factor (desktop 32, 40 or 48px; on touch Form Factors at least the minimum touch target, or a smaller control whose hit area extends to it).

## 4. Shape

Sharp, soft or round. Describe each choice through its effect: sharp reads precise and technical, soft reads friendly and current, round reads playful and approachable.

**Becomes:** the radius for controls, cards, and sheets or dialogs: sharp 2, 4 and 4px; soft 8, 12 and 16px; round 12, 16 and 24px with pill-shaped buttons and chips.

## 5. Depth

Flat (borders separate surfaces), subtle (soft shadows on raised surfaces) or layered (clear elevation steps).

**Becomes:** the elevation levels and what sits on each: flat has one level (overlays only: menus, dialogs); subtle has three (raised cards, menus and popovers, dialogs); layered has four or five (adding sticky headers and toasts). Plus whether surfaces separate by border or by shadow, and the default border width (1px; hairline on React Native).

## 6. Motion

Calm, snappy or expressive. Ask too whether reduced motion should mean no motion at all, or fades only (recommend fades only).

**Becomes:** three durations (fast, normal, slow) and an easing pair:

| Choice | Fast | Normal | Slow | Standard easing | Entrances |
| --- | --- | --- | --- | --- | --- |
| Calm | 150ms | 250ms | 400ms | cubic-bezier(0.4, 0, 0.2, 1) | cubic-bezier(0, 0, 0.2, 1) |
| Snappy | 100ms | 150ms | 250ms | cubic-bezier(0.2, 0, 0, 1) | cubic-bezier(0, 0, 0, 1) |
| Expressive | 150ms | 300ms | 500ms | cubic-bezier(0.2, 0, 0, 1) | springs on React Native, cubic-bezier(0.34, 1.3, 0.64, 1) on web |

And the reduced-motion rule.

## 7. Typography

1. **Families:** confirm the Identity Audit's families, or choose a text family and an optional display family, plus a mono family if the product shows code or tabular data.
2. **Scale:** base size (15–16px on phones, 14–16px on desktop) and ratio: tight (1.125) for dense UIs, moderate (1.2) for most products, dramatic (1.25–1.333) for editorial products. Six to eight sizes cover most products.
3. **Line height:** around 1.5 for body sizes, tightening towards 1.2 for display sizes, rounded to the 4px grid.
4. **Letter spacing:** tighter for large display sizes, wider for small uppercase labels.

**Becomes:** families with fallbacks, base size per Form Factor, ratio, number of sizes, line-height rule and letter-spacing rule.

## 8. References

Two or three products whose look the user wants to be near. Check each earlier answer against them and raise any mismatch (spacious density against a dense reference) as a question. When the user changes an earlier answer, translate it into values again, confirm it, and update that topic.

**Becomes:** the references, and any topic revised after the cross-check.
