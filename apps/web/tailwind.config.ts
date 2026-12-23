import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // پالت برگرفته از معماری ایرانی: کاشی، خشت، زعفران، گچ و شب‌قیر.
        tile: {
          50: "#eef7f5",
          100: "#d7ece8",
          200: "#b2d9d2",
          300: "#7fbfb5",
          400: "#4a9f94",
          500: "#2a8277",
          600: "#1b6a61",
          700: "#15554f",
          800: "#12443f",
          900: "#0f3835",
        },
        clay: {
          50: "#fbf1ec",
          100: "#f5ded2",
          200: "#eabfa9",
          300: "#dc9878",
          400: "#cb7550",
          500: "#b85a36",
          600: "#9c4628",
          700: "#7e3822",
        },
        saffron: {
          50: "#fdf6e7",
          100: "#f9e7bf",
          200: "#f0cf86",
          300: "#e2b459",
          400: "#c9963a",
          500: "#ad7b2b",
        },
        plaster: {
          50: "#fcfaf6",
          100: "#f8f3ea",
          200: "#f1e9db",
          300: "#e6dac7",
          400: "#d5c5ac",
        },
        ink: {
          DEFAULT: "#1d1a16",
          soft: "#3a342c",
          muted: "#6b6258",
        },
      },
      fontFamily: {
        sans: ["Vazirmatn", "system-ui", "sans-serif"],
        display: ["Vazirmatn", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 24px 60px -38px rgba(29, 26, 22, 0.55)",
        lift: "0 30px 70px -40px rgba(21, 85, 79, 0.55)",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        rise: "rise 0.5s ease-out both",
      },
    },
  },
  plugins: [],
};

export default config;
