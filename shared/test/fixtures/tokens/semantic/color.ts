// Semantic colours reference primitives by path. Dark mode follows the
// Reversed Palette (step N -> 110 - N, white <-> black) unless a token gives
// `dark` explicitly: that is an Override. Brand references resolve per mode
// from the Brand Theme.
export const bg = {
  surface: { default: "color.white", subtle: "color.gray.10", raised: { ref: "color.white", dark: "color.gray.90" } },
  brand: { strong: "brand.color.forest", weak: "brand.color.cream" },
  error: { strong: "color.red.60", weak: "color.red.10" },
} as const;

export const text = {
  primary: "color.gray.100",
  secondary: "color.gray.60",
  onBrand: "brand.color.cream",
  error: "color.red.70",
} as const;

export const border = {
  default: "color.gray.30",
  strong: "color.gray.50",
} as const;

export const overlay = {
  scrim: { ref: "color.black", dark: "color.black", alpha: 0.5 },
} as const;
