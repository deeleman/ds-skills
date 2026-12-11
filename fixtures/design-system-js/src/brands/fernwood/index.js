// Brand Theme: Fernwood (Identity Audit, brand guide v2).
export const brand = /** @type {const} */ ({
  name: "fernwood",
  color: {
    forest: { light: "#2F5D50", dark: "#A4C7BB" }, // primary; dark from teal.40
    deepForest: { light: "#234740", dark: "#C8DFD7" }, // pressed Forest; dark from teal.30
    cream: { light: "#F6F1E7", dark: "#211F1B" }, // page surface and text on Forest; dark from gray.100
    oat: { light: "#E9DDD6", dark: "#35322D" }, // secondary surface, tags; dark from gray.90
    ember: "#C8553D", // promotions, under 10% of a layout; graphics and large text only
  },
  fontFamily: {
    body: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
    display: ["Fraunces", "Georgia", "Times New Roman", "serif"],
  },
});
