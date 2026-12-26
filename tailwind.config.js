/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "sans-serif"],
        heading: ["'Outfit'", "sans-serif"],
      },
      colors: {
        lime: {
          DEFAULT: "#A3E635",
          soft: "#ECFCCB",
        },
        forest: {
          DEFAULT: "#0F3D26",
          deep: "#0C2317",
        },
        page: "#F4F7F4",
        border: "#E2EBE5",
        input: "#D5E1D9",
        ring: "#65A30D",
        background: "#F4F7F4",
        foreground: "#0D1F16",
        primary: {
          DEFAULT: "#0F3D26",
          foreground: "#FFFFFF",
        },
        secondary: {
          DEFAULT: "#ECFCCB",
          foreground: "#1A2E05",
        },
        muted: {
          DEFAULT: "#EDF2EE",
          foreground: "#52685C",
        },
        accent: {
          DEFAULT: "#E6F4EA",
          foreground: "#0F3D26",
        },
        destructive: {
          DEFAULT: "#DC2626",
          foreground: "#FFFFFF",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#0D1F16",
        },
        popover: {
          DEFAULT: "#FFFFFF",
          foreground: "#0D1F16",
        },
        sidebar: {
          DEFAULT: "#0C2317",
          foreground: "#F0FDF4",
          primary: "#A3E635",
          "primary-foreground": "#0C2317",
          accent: "#163B29",
          "accent-foreground": "#F0FDF4",
          border: "#1E4230",
          ring: "#A3E635",
        },
        // Cosmic background
        space: {
          DEFAULT: "#030A16",
          soft: "#081A33",
          deep: "#010610",
        },
        // Cyan accent (induk Azza)
        cosmic: {
          DEFAULT: "#7DD3FC",
          soft: "#BAE6FD",
          deep: "#0284C7",
        },
        // Mars red (Smart Key)
        mars: {
          DEFAULT: "#E5484D",
          soft: "#FCA5A5",
          deep: "#991B1B",
        },
        // Text
        bone: "#F1F5F9",
        dust: "#94A3B8",
      },
      borderRadius: {
        sm: "calc(0.85rem * 0.6)",
        md: "calc(0.85rem * 0.8)",
        lg: "0.85rem",
        xl: "calc(0.85rem * 1.4)",
        "2xl": "calc(0.85rem * 1.8)",
        "3xl": "calc(0.85rem * 2.2)",
      },
      keyframes: {
        twinkle: {
          "0%, 100%": { opacity: "0.3" },
          "50%": { opacity: "1" },
        },
        drift: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-12px)" },
        },
        "rise-in": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 20px rgba(125, 211, 252, 0.3)" },
          "50%": { boxShadow: "0 0 40px rgba(125, 211, 252, 0.6)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      },
      animation: {
        twinkle: "twinkle 3s ease-in-out infinite",
        drift: "drift 6s ease-in-out infinite",
        "rise-in": "rise-in 0.5s cubic-bezier(0.22, 1, 0.36, 1) both",
        "glow-pulse": "glow-pulse 3s ease-in-out infinite",
        "float-slow": "float-slow 6s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};