// Contrast pairs checked in every Theme Mode. Paths point into the semantic tier.
export const pairs = [
  { fg: "text.primary", bg: "bg.surface.default", min: 4.5 },
  { fg: "text.secondary", bg: "bg.surface.subtle", min: 4.5 },
  { fg: "text.onBrand", bg: "bg.brand.strong", min: 4.5 },
  { fg: "text.error", bg: "bg.error.weak", min: 4.5 },
  { fg: "border.strong", bg: "bg.surface.default", min: 3 },
] as const;
