import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        obsidian: "#0A0A0C",
        slatePanel: "#131317",
        surface: "#16161A",
        gold: {
          300: "#F6D58E",
          400: "#E8BA5D",
          500: "#D4A13E",
          600: "#B38227"
        }
      },
      fontFamily: {
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        serif: ["Playfair Display", "Georgia", "serif"]
      },
      boxShadow: {
        glass: "0 20px 50px rgba(0, 0, 0, 0.55)",
        goldGlow: "0 0 28px rgba(212, 161, 62, 0.28)"
      }
    }
  },
  plugins: []
};

export default config;
