/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        champagne: "#F5E6D3",
        cream: "#FBF7EF",
        ivory: "#FFF9EE",
        rose: "#D8B4A0",
        "rose-deep": "#C89A80",
        amberdeep: "#4A3525",
        night: "#2C1E16",
        gold: "#E5C158",
        "gold-light": "#F3D98B",
        "gold-deep": "#B8894B",
        ink: "#2B2118",
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        display: ['"Playfair Display"', '"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        halo: "0 0 60px rgba(243, 217, 139, 0.35)",
        glass: "0 18px 50px -22px rgba(74, 53, 37, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.55)",
        goldglow: "0 10px 32px -10px rgba(184, 137, 75, 0.55)",
      },
      keyframes: {
        twinkle: {
          "0%, 100%": { opacity: "0.15", transform: "scale(0.7)" },
          "50%": { opacity: "1", transform: "scale(1.15)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-140%) skewX(-18deg)" },
          "55%, 100%": { transform: "translateX(160%) skewX(-18deg)" },
        },
        eq: {
          "0%, 100%": { transform: "scaleY(0.28)" },
          "50%": { transform: "scaleY(1)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.72)", opacity: "0.5" },
          "100%": { transform: "scale(1.35)", opacity: "0" },
        },
      },
      animation: {
        twinkle: "twinkle 4.5s ease-in-out infinite",
        shimmer: "shimmer 5.5s ease-in-out infinite",
        eq: "eq 1s ease-in-out infinite",
        "pulse-ring": "pulseRing 3.6s ease-out infinite",
      },
    },
  },
  plugins: [],
};
