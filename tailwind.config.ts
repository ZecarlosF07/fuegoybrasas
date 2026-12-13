import type { Config } from "tailwindcss";

const decelerate = "cubic-bezier(0.22, 1, 0.36, 1)";

// Identidad 07. Valores únicos del tema. Roles y patrones en .agents/brand/sistema-visual.md.
const surface = "#FFFFFF";
const ink = "#291A16";
const config = {
  theme: {
    extend: {
      colors: {
        payment: { yape: "#742384" },
        brand: {
          bg: surface, surface, ink, muted: "#67544C",
          action: "#A51D19", "action-hover": "#801612",
          primary: "#FFBF26", "primary-hover": "#F2A918", "on-primary": ink, "primary-border": "#915400",
          border: "#EADFD9", subtle: "#FBF6F2",
          "control-border": "#89746A", success: "#247044", danger: "#B42318", info: "#275F83",
        },
      },
      fontFamily: {
        brand: ["var(--font-lilita)", "Arial Black", "sans-serif"],
        ui: ["var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "campaign": ["clamp(2.625rem, 12vw, 3.5rem)", "0.96"],
        "campaign-wide": ["clamp(3.25rem, 5.8vw, 5.5rem)", "0.95"],
        "brand-mobile": ["2rem", "2.375rem"], "brand-desktop": ["3rem", "3.5rem"],
        "section-mobile": ["1.5rem", "1.875rem"], "section-desktop": ["2rem", "2.5rem"],
        product: ["1.125rem", "1.625rem"],
      },
      borderRadius: { button: "14px", card: "16px", field: "8px" },
      maxWidth: { content: "1200px" },
      transitionDuration: { feedback: "150ms", panel: "220ms" },
      keyframes: {
        "panel-enter": {
          from: { opacity: "0.85", transform: "translateY(8px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "value-change": {
          from: { transform: "scale(0.94)" },
          "48%": { transform: "scale(1.06)" },
          to: { transform: "scale(1)" },
        },
        "title-reveal": {
          from: { opacity: "0.72", transform: "translateY(72%)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "dish-reveal": {
          from: { opacity: "0.84", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "category-line": {
          from: { opacity: "0.55", transform: "scaleX(0.15)" },
          to: { opacity: "1", transform: "scaleX(1)" },
        },
        "hero-scroll": {
          from: { transform: "translateY(0) rotate(0)" },
          to: { transform: "translateY(-10%) rotate(-5deg)" },
        },
        "hero-arrival": {
          from: { transform: "translateY(24px) scale(0.9) rotate(4deg)" },
          to: { transform: "scale(1)" },
        },
      },
      animation: {
        "panel-enter": "panel-enter 220ms ease-out",
        "value-change": `value-change 220ms ${decelerate}`,
        "title-reveal": `title-reveal 600ms ${decelerate} both`,
        "dish-reveal": `dish-reveal 400ms ${decelerate} both`,
        "category-line": `category-line 420ms ${decelerate} both`,
        "hero-scroll": "hero-scroll linear both",
        "hero-arrival": `hero-arrival 840ms ${decelerate} both`,
      },
    },
  },
} satisfies Config;
export default config;
