// Copied from shared/scripts/color.mjs by scripts/sync-shared.mjs. Do not edit this copy: edit the source, then run `npm run sync-shared`.
// Colour maths shared by every ds-skills script: parsing CSS colour strings,
// sRGB <-> OKLab/OKLCH conversion with gamut mapping, WCAG 2.x contrast and
// perceptual distance. Zero dependencies.
//
// Colours travel between functions as { r, g, b, a }, each channel in 0..1.

const NAMED_COLORS = Object.fromEntries(
  (
    "aliceblue:f0f8ff,antiquewhite:faebd7,aqua:00ffff,aquamarine:7fffd4,azure:f0ffff,beige:f5f5dc," +
    "bisque:ffe4c4,black:000000,blanchedalmond:ffebcd,blue:0000ff,blueviolet:8a2be2,brown:a52a2a," +
    "burlywood:deb887,cadetblue:5f9ea0,chartreuse:7fff00,chocolate:d2691e,coral:ff7f50," +
    "cornflowerblue:6495ed,cornsilk:fff8dc,crimson:dc143c,cyan:00ffff,darkblue:00008b,darkcyan:008b8b," +
    "darkgoldenrod:b8860b,darkgray:a9a9a9,darkgreen:006400,darkgrey:a9a9a9,darkkhaki:bdb76b," +
    "darkmagenta:8b008b,darkolivegreen:556b2f,darkorange:ff8c00,darkorchid:9932cc,darkred:8b0000," +
    "darksalmon:e9967a,darkseagreen:8fbc8f,darkslateblue:483d8b,darkslategray:2f4f4f," +
    "darkslategrey:2f4f4f,darkturquoise:00ced1,darkviolet:9400d3,deeppink:ff1493,deepskyblue:00bfff," +
    "dimgray:696969,dimgrey:696969,dodgerblue:1e90ff,firebrick:b22222,floralwhite:fffaf0," +
    "forestgreen:228b22,fuchsia:ff00ff,gainsboro:dcdcdc,ghostwhite:f8f8ff,gold:ffd700,goldenrod:daa520," +
    "gray:808080,green:008000,greenyellow:adff2f,grey:808080,honeydew:f0fff0,hotpink:ff69b4," +
    "indianred:cd5c5c,indigo:4b0082,ivory:fffff0,khaki:f0e68c,lavender:e6e6fa,lavenderblush:fff0f5," +
    "lawngreen:7cfc00,lemonchiffon:fffacd,lightblue:add8e6,lightcoral:f08080,lightcyan:e0ffff," +
    "lightgoldenrodyellow:fafad2,lightgray:d3d3d3,lightgreen:90ee90,lightgrey:d3d3d3,lightpink:ffb6c1," +
    "lightsalmon:ffa07a,lightseagreen:20b2aa,lightskyblue:87cefa,lightslategray:778899," +
    "lightslategrey:778899,lightsteelblue:b0c4de,lightyellow:ffffe0,lime:00ff00,limegreen:32cd32," +
    "linen:faf0e6,magenta:ff00ff,maroon:800000,mediumaquamarine:66cdaa,mediumblue:0000cd," +
    "mediumorchid:ba55d3,mediumpurple:9370db,mediumseagreen:3cb371,mediumslateblue:7b68ee," +
    "mediumspringgreen:00fa9a,mediumturquoise:48d1cc,mediumvioletred:c71585,midnightblue:191970," +
    "mintcream:f5fffa,mistyrose:ffe4e1,moccasin:ffe4b5,navajowhite:ffdead,navy:000080,oldlace:fdf5e6," +
    "olive:808000,olivedrab:6b8e23,orange:ffa500,orangered:ff4500,orchid:da70d6,palegoldenrod:eee8aa," +
    "palegreen:98fb98,paleturquoise:afeeee,palevioletred:db7093,papayawhip:ffefd5,peachpuff:ffdab9," +
    "peru:cd853f,pink:ffc0cb,plum:dda0dd,powderblue:b0e0e6,purple:800080,rebeccapurple:663399," +
    "red:ff0000,rosybrown:bc8f8f,royalblue:4169e1,saddlebrown:8b4513,salmon:fa8072,sandybrown:f4a460," +
    "seagreen:2e8b57,seashell:fff5ee,sienna:a0522d,silver:c0c0c0,skyblue:87ceeb,slateblue:6a5acd," +
    "slategray:708090,slategrey:708090,snow:fffafa,springgreen:00ff7f,steelblue:4682b4,tan:d2b48c," +
    "teal:008080,thistle:d8bfd8,tomato:ff6347,turquoise:40e0d0,violet:ee82ee,wheat:f5deb3,white:ffffff," +
    "whitesmoke:f5f5f5,yellow:ffff00,yellowgreen:9acd32"
  )
    .split(",")
    .map((pair) => pair.split(":")),
);

export const NAMED_COLOR_NAMES = Object.keys(NAMED_COLORS);

const clamp01 = (value) => Math.min(1, Math.max(0, value));

function parseHex(hex) {
  const digits = hex.slice(1);
  if (![3, 4, 6, 8].includes(digits.length) || /[^0-9a-f]/i.test(digits)) return null;
  const full = digits.length <= 4 ? [...digits].map((digit) => digit + digit).join("") : digits;
  const channel = (index) => parseInt(full.slice(index * 2, index * 2 + 2), 16) / 255;
  return { r: channel(0), g: channel(1), b: channel(2), a: full.length === 8 ? channel(3) : 1 };
}

// Splits "rgb(1 2 3 / 50%)" or "rgba(1, 2, 3, .5)" into ["1", "2", "3", "50%"].
function functionArgs(input) {
  const inner = input.slice(input.indexOf("(") + 1, input.lastIndexOf(")"));
  return inner
    .replace(/\s*\/\s*/, " ")
    .split(/[\s,]+/)
    .filter(Boolean);
}

function parseAlpha(token) {
  if (token === undefined) return 1;
  return clamp01(token.endsWith("%") ? parseFloat(token) / 100 : parseFloat(token));
}

function parseHue(token) {
  const value = parseFloat(token);
  if (token.endsWith("turn")) return value * 360;
  if (token.endsWith("rad")) return (value * 180) / Math.PI;
  return value;
}

function hslToRgb(h, s, l) {
  const hue = (((h % 360) + 360) % 360) / 360;
  if (s === 0) return { r: l, g: l, b: l };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const channel = (t) => {
    const x = t < 0 ? t + 1 : t > 1 ? t - 1 : t;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  return { r: channel(hue + 1 / 3), g: channel(hue), b: channel(hue - 1 / 3) };
}

/**
 * Parses a CSS colour string (hex, rgb[a], hsl[a], oklch, a named colour or
 * `transparent`) into { r, g, b, a }, or returns null when it is not a colour.
 */
export function parseColor(input) {
  const value = String(input).trim().toLowerCase();
  if (value.startsWith("#")) return parseHex(value);
  if (value === "transparent") return { r: 0, g: 0, b: 0, a: 0 };
  if (NAMED_COLORS[value]) return parseHex(`#${NAMED_COLORS[value]}`);

  const fn = value.match(/^(rgba?|hsla?|oklch)\(/)?.[1];
  if (!fn || !value.endsWith(")")) return null;
  const args = functionArgs(value);
  if (args.length < 3 || args.slice(0, 3).some((arg) => Number.isNaN(parseFloat(arg)))) return null;

  if (fn.startsWith("rgb")) {
    const channel = (token) =>
      clamp01(token.endsWith("%") ? parseFloat(token) / 100 : parseFloat(token) / 255);
    return { r: channel(args[0]), g: channel(args[1]), b: channel(args[2]), a: parseAlpha(args[3]) };
  }
  if (fn.startsWith("hsl")) {
    const rgb = hslToRgb(parseHue(args[0]), clamp01(parseFloat(args[1]) / 100), clamp01(parseFloat(args[2]) / 100));
    return { ...rgb, a: parseAlpha(args[3]) };
  }
  const l = args[0].endsWith("%") ? parseFloat(args[0]) / 100 : parseFloat(args[0]);
  const c = args[1].endsWith("%") ? (parseFloat(args[1]) / 100) * 0.4 : parseFloat(args[1]);
  return { ...oklchToRgb({ l, c, h: parseHue(args[2]) }), a: parseAlpha(args[3]) };
}

/** Formats a colour as uppercase `#RRGGBB`, or `#RRGGBBAA` when it is translucent. */
export function toHex({ r, g, b, a = 1 }) {
  const channel = (value) =>
    Math.round(clamp01(value) * 255)
      .toString(16)
      .padStart(2, "0");
  const hex = `#${channel(r)}${channel(g)}${channel(b)}`;
  return (a < 1 ? hex + channel(a) : hex).toUpperCase();
}

/** Parses then re-formats a colour, so equal colours written differently compare equal. */
export function normalizeColor(input) {
  const color = parseColor(input);
  return color ? toHex(color) : null;
}

const toLinear = (value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
const fromLinear = (value) => (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055);

export function rgbToOklab({ r, g, b }) {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  return {
    l: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  };
}

function oklabToLinearRgb({ l, a, b }) {
  const lms = [
    (l + 0.3963377774 * a + 0.2158037573 * b) ** 3,
    (l - 0.1055613458 * a - 0.0638541728 * b) ** 3,
    (l - 0.0894841775 * a - 1.291485548 * b) ** 3,
  ];
  return {
    r: 4.0767416621 * lms[0] - 3.3077115913 * lms[1] + 0.2309699292 * lms[2],
    g: -1.2684380046 * lms[0] + 2.6097574011 * lms[1] - 0.3413193965 * lms[2],
    b: -0.0041960863 * lms[0] - 0.7034186147 * lms[1] + 1.707614701 * lms[2],
  };
}

export function rgbToOklch(color) {
  const { l, a, b } = rgbToOklab(color);
  const h = (Math.atan2(b, a) * 180) / Math.PI;
  return { l, c: Math.hypot(a, b), h: h < 0 ? h + 360 : h };
}

const inGamut = ({ r, g, b }) => [r, g, b].every((value) => value >= -1e-4 && value <= 1 + 1e-4);

/**
 * Converts OKLCH to sRGB. Colours outside the sRGB gamut keep their lightness
 * and hue and lose chroma until they fit, which is how browsers map oklch().
 */
export function oklchToRgb({ l, c, h }) {
  const toLinearRgb = (chroma) => {
    const radians = (h * Math.PI) / 180;
    return oklabToLinearRgb({ l, a: chroma * Math.cos(radians), b: chroma * Math.sin(radians) });
  };
  let linear = toLinearRgb(c);
  if (!inGamut(linear)) {
    let low = 0;
    let high = c;
    for (let i = 0; i < 24; i++) {
      const mid = (low + high) / 2;
      if (inGamut(toLinearRgb(mid))) low = mid;
      else high = mid;
    }
    linear = toLinearRgb(low);
  }
  return { r: clamp01(fromLinear(linear.r)), g: clamp01(fromLinear(linear.g)), b: clamp01(fromLinear(linear.b)), a: 1 };
}

/** Paints a translucent colour over an opaque background. */
export function composite(foreground, background) {
  const a = foreground.a ?? 1;
  const mix = (front, back) => front * a + back * (1 - a);
  return { r: mix(foreground.r, background.r), g: mix(foreground.g, background.g), b: mix(foreground.b, background.b), a: 1 };
}

/** WCAG 2.x relative luminance of an opaque colour. */
export function relativeLuminance({ r, g, b }) {
  const [lr, lg, lb] = [r, g, b].map(toLinear);
  return 0.2126 * lr + 0.7152 * lg + 0.0722 * lb;
}

/**
 * WCAG 2.x contrast ratio (1..21) between a foreground and a background.
 * Accepts colour strings or { r, g, b, a }. A translucent foreground is
 * composited over the background first; the background must be opaque.
 */
export function contrastRatio(foreground, background) {
  const bg = typeof background === "string" ? parseColor(background) : background;
  const fgRaw = typeof foreground === "string" ? parseColor(foreground) : foreground;
  if (!fgRaw || !bg) throw new Error(`Cannot compute contrast for ${foreground} on ${background}`);
  const fg = composite(fgRaw, bg);
  const [lighter, darker] = [relativeLuminance(fg), relativeLuminance(bg)].sort((x, y) => y - x);
  return (lighter + 0.05) / (darker + 0.05);
}

/** Euclidean distance in OKLab. Below ~0.02 two colours read as the same to most people. */
export function deltaEOK(first, second) {
  const x = rgbToOklab(typeof first === "string" ? parseColor(first) : first);
  const y = rgbToOklab(typeof second === "string" ? parseColor(second) : second);
  return Math.hypot(x.l - y.l, x.a - y.a, x.b - y.b);
}
