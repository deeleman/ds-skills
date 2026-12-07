// A Brand Theme: the brand's palette, sized to need, and its fonts.
// A colour given as { light, dark } swaps per Theme Mode.
export const brand = {
  name: "fernwood",
  color: {
    forest: { light: "#2F5D50", dark: "#A4C7BB" },
    cream: { light: "#F6F1E7", dark: "#1A3A31" },
    ember: "#C8553D",
  },
  fontFamily: {
    display: ["Fraunces", "Georgia", "serif"],
    body: ["Inter", "system-ui", "sans-serif"],
  },
} as const;
