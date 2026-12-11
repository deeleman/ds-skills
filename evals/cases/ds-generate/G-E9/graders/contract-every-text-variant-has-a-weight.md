---
type: 'regex'
pattern: '\{(?!const\})(?:(?!fontWeight)[^{}])*\}'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/src/tokens/semantic/typography.ts' }
---
