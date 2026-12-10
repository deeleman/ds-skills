---
type: 'regex'
pattern: '^\s*gray\s*:'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/src/tokens/primitive/color.ts' }
flags: 'm'
---
