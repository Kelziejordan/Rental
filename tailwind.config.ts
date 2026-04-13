import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        granite: {
          950: "#0E1012",
          900: "#141618",
          800: "#1C1F22",
          700: "#242830",
          600: "#2E333A",
          500: "#3A4048",
          400: "#4A5058",
          300: "#6B7280",
          200: "#8B9199",
          100: "#B8BEC5",
          50:  "#EAE8E4",
        },
        bronze: {
          DEFAULT: "#B8956A",
          dim:    "#7A6247",
          bright: "#D4AF88",
        },
        signal: {
          success: "#4B8A6A",
          danger:  "#8A4B4B",
          warning: "#8A7A4B",
        },
      },
      fontFamily: {
        display: ["'Barlow Condensed'", "sans-serif"],
        sans:    ["'Barlow'", "sans-serif"],
        mono:    ["'IBM Plex Mono'", "monospace"],
      },
      borderWidth: {
        "0.5": "0.5px",
      },
    },
  },
  plugins: [],
};

export default config;
