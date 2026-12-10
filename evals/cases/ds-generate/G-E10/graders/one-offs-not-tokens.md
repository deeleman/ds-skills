---
type: 'regex'
pattern: '(?<![\w.])(?:22|18|14|10|6)(?![\w.])'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/src/tokens/primitive/space.ts' }
---
