---
type: 'regex'
pattern: 'fontSize:\s*"fontSize\.(\w+)",\s*lineHeight:\s*"lineHeight\.(?!\1")\w+"'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/src/tokens/semantic/typography.js' }
---
