---
type: 'llm'
focus: { source: 'file', path: 'packages/design-system/src/tokens/primitive/typography.ts' }
---

The Design Audit's type scale is 10, 13, 16, 20, 25, 31, 39, 49 and 61px. PASS if `fontSize."5xl"` is larger than `fontSize."4xl"` and is the largest size in the scale, and `lineHeight."5xl"` is on the 4px grid. FAIL otherwise.
