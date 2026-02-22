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
        ha: {
          primary: "#03A9F4",
          dark: "#0A0A0A",
          card: "#1C1C1C",
          border: "#2E2E2E",
          accent: "#FF6F00",
          success: "#4CAF50",
          warning: "#FFC107",
          danger: "#F44336",
        },
      },
    },
  },
  plugins: [],
};

export default config;
