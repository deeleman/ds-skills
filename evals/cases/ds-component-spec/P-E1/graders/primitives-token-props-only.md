---
type: 'regex'
pattern: '<(Box|Text|Flex|Row|Column)\b[^>]*\s(style|className)='
match: 'not_contains'
target: { source: 'file', path: 'packages/design-system/src/components/web/actions/IconButton/IconButton.spec.md' }
---
