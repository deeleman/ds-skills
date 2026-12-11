// Text Variants. fontSize and lineHeight always share a key.
export const textVariant = /** @type {const} */ ({
  display: {
    lg: { fontFamily: "brand.fontFamily.display", fontWeight: "fontWeight.bold", fontSize: "fontSize.4xl", lineHeight: "lineHeight.4xl", letterSpacing: "letterSpacing.tight" },
    md: { fontFamily: "brand.fontFamily.display", fontWeight: "fontWeight.semibold", fontSize: "fontSize.3xl", lineHeight: "lineHeight.3xl", letterSpacing: "letterSpacing.tight" },
    sm: { fontFamily: "brand.fontFamily.display", fontWeight: "fontWeight.semibold", fontSize: "fontSize.2xl", lineHeight: "lineHeight.2xl", letterSpacing: "letterSpacing.normal" },
  },
  title: {
    lg: { fontFamily: "brand.fontFamily.display", fontWeight: "fontWeight.semibold", fontSize: "fontSize.xl", lineHeight: "lineHeight.xl", letterSpacing: "letterSpacing.normal" },
    md: { fontFamily: "brand.fontFamily.body", fontWeight: "fontWeight.semibold", fontSize: "fontSize.lg", lineHeight: "lineHeight.lg", letterSpacing: "letterSpacing.normal" },
    sm: { fontFamily: "brand.fontFamily.body", fontWeight: "fontWeight.semibold", fontSize: "fontSize.md", lineHeight: "lineHeight.md", letterSpacing: "letterSpacing.normal" },
  },
  body: {
    lg: { fontFamily: "brand.fontFamily.body", fontWeight: "fontWeight.regular", fontSize: "fontSize.lg", lineHeight: "lineHeight.lg", letterSpacing: "letterSpacing.normal" },
    md: { fontFamily: "brand.fontFamily.body", fontWeight: "fontWeight.regular", fontSize: "fontSize.md", lineHeight: "lineHeight.md", letterSpacing: "letterSpacing.normal" },
    sm: { fontFamily: "brand.fontFamily.body", fontWeight: "fontWeight.regular", fontSize: "fontSize.sm", lineHeight: "lineHeight.sm", letterSpacing: "letterSpacing.normal" },
  },
  label: {
    lg: { fontFamily: "brand.fontFamily.body", fontWeight: "fontWeight.medium", fontSize: "fontSize.md", lineHeight: "lineHeight.md", letterSpacing: "letterSpacing.normal" },
    md: { fontFamily: "brand.fontFamily.body", fontWeight: "fontWeight.medium", fontSize: "fontSize.sm", lineHeight: "lineHeight.sm", letterSpacing: "letterSpacing.normal" },
    sm: { fontFamily: "brand.fontFamily.body", fontWeight: "fontWeight.semibold", fontSize: "fontSize.sm", lineHeight: "lineHeight.sm", letterSpacing: "letterSpacing.wide" },
  },
  caption: {
    md: { fontFamily: "brand.fontFamily.body", fontWeight: "fontWeight.regular", fontSize: "fontSize.sm", lineHeight: "lineHeight.sm", letterSpacing: "letterSpacing.normal" },
  },
});
