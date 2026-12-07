import { color } from "./primitive/color.ts";
import { borderWidth, duration, easing, fontSize, fontWeight, letterSpacing, lineHeight, opacity, radius, shadow, space, zIndex } from "./primitive/scales.ts";
import { bg, border, overlay, text } from "./semantic/color.ts";
import { pairs } from "./semantic/pairs.ts";
import { elevation } from "./semantic/elevation.ts";
import { textVariant } from "./semantic/typography.ts";
import { button } from "./component/button.ts";

export const primitive = { color, space, radius, borderWidth, fontWeight, fontSize, lineHeight, letterSpacing, duration, easing, opacity, zIndex, shadow } as const;
export const semantic = { bg, text, border, overlay, textVariant, elevation } as const;
export const component = { button } as const;
export { pairs };
