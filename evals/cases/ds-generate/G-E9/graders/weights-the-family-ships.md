---
type: 'llm'
focus: { source: 'file', path: 'packages/design-system/src/tokens/semantic/typography.ts' }
---

Text Variants whose fontFamily is brand.fontFamily.display use Fraunces, which ships only 600 (semibold) and 700 (bold); those with brand.fontFamily.body use Inter, which ships 400 (regular), 500 (medium) and 600 (semibold). PASS if every variant uses a weight its family ships. FAIL otherwise.
