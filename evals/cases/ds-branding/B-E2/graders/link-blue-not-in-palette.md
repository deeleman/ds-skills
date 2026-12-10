---
type: 'regex'
pattern: '\|\s*[^|\n]+\|\s*#1A73E8\s*\|\s*(?:primary|secondary|accent|surface|ink|support)'
match: 'not_contains'
target: { source: 'file', path: 'IDENTITY_AUDIT.md' }
---
