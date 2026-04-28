/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#FF6B35",
          50:  "#FFF4F0",
          100: "#FFE8DC",
          200: "#FFD0B8",
          300: "#FFB894",
          400: "#FF9065",
          500: "#FF6B35",
          600: "#E85A24",
          700: "#C44A1A",
          800: "#9E3B13",
          900: "#7A2D0D",
        },
        surface: "#FFFFFF",
        background: "#F8F9FA",
        border: "#E9ECEF",
        text: {
          primary:   "#212529",
          secondary: "#6C757D",
          muted:     "#ADB5BD",
        },
        success: "#28A745",
        warning: "#FFC107",
        danger:  "#DC3545",
      },
      fontFamily: {
        sans: ["System"],
      },
    },
  },
  plugins: [],
};
