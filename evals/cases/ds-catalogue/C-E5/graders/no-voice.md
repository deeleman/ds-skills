---
type: 'regex'
pattern: '>Voice &amp; tone<|>Voice & tone<'
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/tokens-catalogue/index.html' }
---
