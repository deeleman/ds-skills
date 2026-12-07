// Non-colour primitive scales. Lengths are unitless pixels; the web adapter adds `px`.
export const space = { 0: 0, 1: 2, 2: 4, 3: 8, 4: 12, 5: 16, 6: 24, 7: 32 } as const;
export const radius = { none: 0, sm: 4, md: 8, lg: 12, full: 9999 } as const;
export const borderWidth = { thin: 1, thick: 2 } as const;
export const fontWeight = { regular: 400, medium: 500, semibold: 600, bold: 700 } as const;
export const fontSize = { sm: 13, md: 15, lg: 20, xl: 28 } as const;
export const lineHeight = { sm: 18, md: 22, lg: 28, xl: 34 } as const;
export const letterSpacing = { tight: "-0.02em", normal: "0em", wide: "0.04em" } as const;
export const duration = { fast: 150, normal: 250 } as const;
export const easing = { standard: [0.2, 0, 0, 1], exit: [0.4, 0, 1, 1] } as const;
export const opacity = { disabled: 0.4 } as const;
export const zIndex = { base: 0, overlay: 1000, toast: 1100 } as const;
