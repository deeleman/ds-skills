---
"ds-skills": minor
---

feat: precise types for the values `useTheme()` returns

Semantic and component values used to share one broad type, so `backgroundColor: theme.semantic.bg.raised.default` needed a cast. Each value now has the type its token resolves to: colours are strings, spacing and sizes numbers, elevation a shadow per platform, and Text Variants an object of font values. Nothing changes at runtime. Run `/ds-generate` again to get the new types.
