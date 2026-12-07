// Text Variants: composites whose leaves are references.
export const textVariant = {
  body: {
    md: { fontFamily: "brand.fontFamily.body", fontWeight: "fontWeight.regular", fontSize: "fontSize.md", lineHeight: "lineHeight.md", letterSpacing: "letterSpacing.normal" },
  },
  title: {
    lg: { fontFamily: "brand.fontFamily.display", fontWeight: "fontWeight.bold", fontSize: "fontSize.xl", lineHeight: "lineHeight.xl", letterSpacing: "letterSpacing.tight" },
  },
} as const;
