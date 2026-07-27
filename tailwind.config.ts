import type { Config } from "tailwindcss";

// ---------------------------------------------------------------------------
// Tablefare design tokens
// Palette:
//   ink      #221C18  — near-black warm charcoal, primary text / dark surfaces
//   cream    #FBF7EF  — warm paper background
//   saffron  #E2A33B  — primary accent (food warmth, calls to action)
//   burgundy #7A2E3B  — secondary accent (staff / operations side, premium)
//   sage     #6F9174  — success / ready / confirmed states
//   clay     #C9BBAA  — muted borders & dividers on cream
// Type:
//   display: "Fraunces"      — characterful serif, used sparingly for headings
//   body:    "Public Sans"   — clean humanist sans for UI copy
//   mono:    "IBM Plex Mono" — order numbers, timestamps, table codes
// ---------------------------------------------------------------------------

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#221C18",
          50: "#F5F3F1",
          100: "#E7E2DD",
          200: "#C9C0B7",
          300: "#A99C8E",
          400: "#7C6E60",
          500: "#544940",
          600: "#3B322B",
          700: "#2C251F",
          800: "#221C18",
          900: "#161210",
        },
        cream: {
          DEFAULT: "#FBF7EF",
          50: "#FFFEFC",
          100: "#FBF7EF",
          200: "#F4EDDF",
          300: "#EBE0CB",
        },
        saffron: {
          DEFAULT: "#E2A33B",
          50: "#FCF3E2",
          100: "#F8E4BC",
          300: "#EDBE6E",
          500: "#E2A33B",
          600: "#C48322",
          700: "#A9711F",
        },
        burgundy: {
          DEFAULT: "#7A2E3B",
          50: "#F4E6E8",
          100: "#E3BFC5",
          300: "#A85763",
          500: "#7A2E3B",
          700: "#5A2029",
          900: "#3B151B",
        },
        sage: {
          DEFAULT: "#6F9174",
          50: "#EBF2EC",
          100: "#CFE0D1",
          300: "#9DBD9F",
          500: "#6F9174",
          700: "#4E6B52",
        },
        clay: {
          DEFAULT: "#C9BBAA",
          100: "#EFE9E0",
          300: "#D9CCBB",
          500: "#C9BBAA",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      borderRadius: {
        xl2: "1.25rem",
        xl3: "1.75rem",
      },
      boxShadow: {
        soft: "0 2px 8px rgba(34, 28, 24, 0.06), 0 1px 2px rgba(34,28,24,0.04)",
        lifted: "0 12px 32px rgba(34, 28, 24, 0.14), 0 2px 8px rgba(34,28,24,0.06)",
        ring: "0 0 0 3px rgba(226, 163, 59, 0.35)",
      },
      keyframes: {
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(226,163,59,0.55)" },
          "70%": { boxShadow: "0 0 0 12px rgba(226,163,59,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(226,163,59,0)" },
        },
        "rise-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "pulse-ring": "pulse-ring 1.8s cubic-bezier(0.4,0,0.6,1) infinite",
        "rise-in": "rise-in 0.4s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
