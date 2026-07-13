/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ["'JetBrains Mono'", "monospace"],
        sans: ["'DM Sans'", "sans-serif"],
        display: ["'Syne'", "sans-serif"],
      },
      colors: {
        ink: {
          950: "#08090a",
          900: "#0f1117",
          800: "#1a1d27",
          700: "#232838",
          600: "#2e3447",
        },
        signal: {
          DEFAULT: "#00e5a0",
          dim: "#00b87f",
          glow: "rgba(0,229,160,0.15)",
        },
      },
    },
  },
  plugins: [],
};

