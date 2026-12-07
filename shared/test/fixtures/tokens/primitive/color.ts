// Primitive colour families: one neutral, at most six hues, steps 10 (lightest) to 100.
export const color = {
  white: "#FFFFFF",
  black: "#000000",
  gray: { 10: "#F6F7F8", 20: "#E9EBEF", 30: "#D6D9DF", 40: "#B9BEC7", 50: "#898E9A", 60: "#696F7B", 70: "#555B66", 80: "#434851", 90: "#2F333A", 100: "#1D1F25" },
  green: { 10: "#EEFBEF", 20: "#D9F4DC", 30: "#B8E8BD", 40: "#87D392", 50: "#1E8E3E", 60: "#008432", 70: "#006E29", 80: "#00581F", 90: "#003F14", 100: "#001303" },
  blue: { 10: "#F2F7FF", 20: "#E0ECFF", 30: "#C2DBFF", 40: "#95C0FF", 50: "#1A73E8", 60: "#0068DF", 70: "#0055B9", 80: "#004395", 90: "#002F6D", 100: "#000314" },
  red: { 10: "#FFF4F2", 20: "#FFE4E0", 30: "#FFCBC2", 40: "#FFA193", 50: "#EE5A4B", 60: "#D93025", 70: "#AD0001", 80: "#8B0001", 90: "#660000", 100: "#400000" },
} as const;
