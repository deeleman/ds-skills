/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: "#2F5D50",
        "brand-dark": "#234740",
        cream: "#F6F1E7",
        danger: "#D93025",
        success: "#1E8E3E",
      },
      spacing: {
        18: "4.5rem",
        "gutter": "22px",
      },
      borderRadius: {
        card: "10px",
        pill: "999px",
      },
      fontFamily: {
        sans: ["Inter", "Helvetica Neue", "Arial", "sans-serif"],
        display: ["Fraunces", "Georgia", "serif"],
      },
    },
  },
};
