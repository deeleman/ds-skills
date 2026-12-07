// Colour primitives: one warm neutral and five hues, built with palette.mjs from the Design Audit's seeds.
export const color = {
  white: "#FFFFFF",
  black: "#000000",
  gray: { 10: "#F7F7F5", 20: "#ECEBE8", 30: "#DBD9D4", 40: "#C1BDB7", 50: "#928E85", 60: "#736E65", 70: "#5E5A52", 80: "#4B4740", 90: "#35322D", 100: "#211F1B" },
  teal: { 10: "#F2F8F6", 20: "#E2EFEA", 30: "#C8DFD7", 40: "#A4C7BB", 50: "#6B9789", 60: "#497A6B", 70: "#2F5D50", 80: "#295145", 90: "#1A3A31", 100: "#0D241E" },
  red: { 10: "#FFF4F4", 20: "#FFE4E4", 30: "#FFCACB", 40: "#FF9FA3", 50: "#E85D6B", 60: "#C62845", 70: "#A90C33", 80: "#890026", 90: "#640019", 100: "#42000D" },
  amber: { 10: "#FFF5E8", 20: "#F7DFBE", 30: "#E7BE81", 40: "#C98A00", 50: "#B97F00", 60: "#936400", 70: "#7A5200", 80: "#614000", 90: "#462D00", 100: "#2D1B00" },
  green: { 10: "#F1FAED", 20: "#DFF2D6", 30: "#C4E5B3", 40: "#9CCF81", 50: "#4C8A1E", 60: "#3F7E00", 70: "#346B00", 80: "#285500", 90: "#1B3D00", 100: "#041200" },
  blue: { 10: "#F3F7FF", 20: "#E1ECFF", 30: "#C6DAFF", 40: "#9BBEFF", 50: "#518AFF", 60: "#2563EB", 70: "#134CCB", 80: "#083AA8", 90: "#03277E", 100: "#001656" },
} as const;
