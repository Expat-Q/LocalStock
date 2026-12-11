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
        ivory: "#FAF8F4",
        sheet: "#FFFFFF",
        sheetAlt: "#F2EEE6",
        forest: "#14231D",
        forestSub: "#2D4239",
        ochre: "#9A6B1E",
        ochreHover: "#7B5314",
        inkPrimary: "#121A17",
        inkSecondary: "#4B5953",
        borderRule: "#D5CEC0",
        gainText: "#166534",
        gainBg: "#EBF7EE",
        cashBlue: "#365573",
        warnText: "#9A5B13",
        warnBg: "#FCF4E3",
        lossText: "#9B1C1C",
        lossBg: "#FBECEB",
        disabledBg: "#E6E1D7",
        disabledText: "#8C867B",
      },
      fontFamily: {
        sans: ["var(--font-ibm-plex-sans)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
        mono: ["var(--font-ibm-plex-mono)", "SFMono-Regular", "Consolas", "monospace"],
      },
      borderRadius: {
        control: "3px",
        panel: "4px",
      },
    },
  },
  plugins: [],
};

export default config;
