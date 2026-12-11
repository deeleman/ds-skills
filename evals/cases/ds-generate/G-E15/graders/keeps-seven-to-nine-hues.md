---
type: 'llm'
focus: { source: 'file', path: 'packages/design-system/src/tokens/primitive/color.ts' }
---

Count the colour families in `color`, leaving out `white`, `black` and `gray` (the Neutral). PASS if there are seven, eight or nine hue families, and they include a family seeded near Teal #1FA2A6 and one near Berry #B5368F (each subject colour of the Prism brand keeps its own family). FAIL if there are six or fewer, more than nine, or Teal or Berry has been merged into another family.
