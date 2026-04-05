import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          900: "#0f1419",
          800: "#162133",
          700: "#1e3a5f",
          600: "#2a4a73",
          500: "#365a87",
        },
        amber: {
          DEFAULT: "#d4841f",
          light: "#e6a54a",
          dark: "#b06c14",
        },
        gold: "#fbbf24",
      },
    },
  },
  plugins: [],
};

export default config;
