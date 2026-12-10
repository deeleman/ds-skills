---
type: 'regex'
pattern: '^\s*(?:forest|deepForest|cream|ember|oat|brand|primary|secondary|accent)\s*:'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/src/tokens/primitive/color.ts' }
flags: 'm'
---
