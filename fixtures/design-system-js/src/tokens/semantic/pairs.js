// Every contrast pair validate.mjs checks, in every Theme Mode.
const surfaces = /** @type {const} */ (["bg.neutral.default", "bg.neutral.subtle", "bg.raised.default"]);
const statuses = /** @type {const} */ (["info", "success", "warning", "error"]);

export const pairs = /** @type {const} */ ([
  ...["text.primary", "text.secondary", "text.tertiary"].flatMap((fg) => surfaces.map((bg) => ({ fg, bg, min: 4.5 }))),
  { fg: "text.inverse.primary", bg: "bg.inverse.default", min: 4.5 },
  { fg: "text.inverse.secondary", bg: "bg.inverse.default", min: 4.5 },
  { fg: "text.brand", bg: "bg.neutral.default", min: 4.5 },
  { fg: "interaction.link.default", bg: "bg.neutral.default", min: 4.5 },
  { fg: "text.onBrand", bg: "bg.brand.strong", min: 4.5 },
  ...statuses.flatMap((status) => [
    { fg: `text.${status}`, bg: `bg.${status}.weak`, min: 4.5 },
    { fg: `text.${status}`, bg: "bg.neutral.default", min: 4.5 },
    { fg: "text.onStatus", bg: `bg.${status}.strong`, min: 4.5 },
    { fg: `fg.${status}`, bg: "bg.neutral.default", min: 3 },
    { fg: "fg.onStatus", bg: `bg.${status}.strong`, min: 3 },
    { fg: `border.${status}`, bg: "bg.neutral.default", min: 3 },
  ]),
  { fg: "fg.neutral.default", bg: "bg.neutral.default", min: 3 },
  { fg: "fg.brand", bg: "bg.neutral.default", min: 3 },
  { fg: "fg.onBrand", bg: "bg.brand.strong", min: 3 },
  { fg: "border.neutral.strong", bg: "bg.neutral.default", min: 3 },
  { fg: "interaction.focusRing", bg: "bg.neutral.default", min: 3 },
  { fg: "interaction.focusRing", bg: "bg.raised.default", min: 3 },
  // interaction.focusRing on bg.brand.strong is left out on purpose: no colour reaches 3:1 against both
  // white (bg.raised.default) and Forest, which are only 7.49:1 apart. The ring is drawn with a 2px offset,
  // so its adjacent colour is the surface behind the control, which the two pairs above cover.
]);
