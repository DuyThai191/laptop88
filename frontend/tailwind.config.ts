import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#CE181E",
          hover: "#B31419",
          light: "#FDF2F2",
          dark: "#111827",
        },
      },
      borderRadius: {
        DEFAULT: "6px",
        md: "6px",
      },
    },
  },
  plugins: [],
};

export default config;
