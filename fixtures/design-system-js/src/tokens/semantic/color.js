// Semantic colours. Light is written; dark follows the Reversed Palette unless `dark` is given (an Override).
export const bg = /** @type {const} */ ({
  neutral: { default: "brand.color.cream", subtle: "brand.color.oat", strong: "color.gray.30", pressed: "color.gray.40" },
  raised: { default: { ref: "color.white", dark: "color.gray.90" } },
  inverse: { default: "color.gray.100" },
  brand: { strong: "brand.color.forest", weak: "color.teal.20", pressed: "brand.color.deepForest" },
  info: { strong: "color.blue.60", weak: "color.blue.10" },
  success: { strong: "color.green.60", weak: "color.green.10" },
  warning: { strong: "color.amber.60", weak: "color.amber.10" },
  error: { strong: "color.red.60", weak: "color.red.10" },
  disabled: "color.gray.20",
});

export const fg = /** @type {const} */ ({
  neutral: { default: "color.gray.90", subtle: "color.gray.70", disabled: "color.gray.50" },
  inverse: "color.gray.10",
  brand: "brand.color.forest",
  onBrand: "brand.color.cream",
  info: "color.blue.60",
  success: "color.green.60",
  warning: "color.amber.60",
  error: "color.red.60",
  onStatus: "color.white",
});

export const text = /** @type {const} */ ({
  primary: "color.gray.100",
  secondary: "color.gray.80",
  tertiary: "color.gray.70",
  disabled: "color.gray.50",
  inverse: { primary: "color.gray.10", secondary: "color.gray.40" },
  brand: "brand.color.forest",
  onBrand: "brand.color.cream",
  info: "color.blue.70",
  success: "color.green.70",
  warning: "color.amber.70",
  error: "color.red.70",
  onStatus: "color.white",
});

export const border = /** @type {const} */ ({
  neutral: { default: "color.gray.30", subtle: "color.gray.20", strong: "color.gray.60" },
  brand: "brand.color.forest",
  info: "color.blue.60",
  success: "color.green.60",
  warning: "color.amber.60",
  error: "color.red.60",
  disabled: "color.gray.20",
});

export const interaction = /** @type {const} */ ({
  focusRing: "color.teal.60",
  selection: "color.teal.20",
  link: { default: "color.teal.70", pressed: "color.teal.80" },
  track: { on: "brand.color.forest", off: "color.gray.50" },
});

export const overlay = /** @type {const} */ ({
  scrim: { ref: "color.black", dark: "color.black", alpha: 0.5 }, // Override: reversal would make it a white wash
});
