---
type: 'regex'
pattern: 'shell[^"]*body[^>]*#FFFFFF'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/tokens-catalogue/index.html' }
---
