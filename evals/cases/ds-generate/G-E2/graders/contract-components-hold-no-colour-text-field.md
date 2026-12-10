---
type: 'regex'
pattern: '"(?:color|bg|fg|text|border|brand|interaction)\.'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/src/tokens/component/text-field.ts' }
---
