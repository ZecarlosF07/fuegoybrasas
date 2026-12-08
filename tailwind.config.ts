import type { Config } from "tailwindcss";

const decelerate = "cubic-bezier(0.22, 1, 0.36, 1)";

// Valores de ejecución del sistema canónico: .agents/brand/sistema-visual.md.
const config: Config = {
  theme: {
    extend: {
      colors: {
        payment: { yape: "#742384", plin: "#01E0CD" },
        brand: {
          bg: "#FFFFFF", surface: "#FFFFFF", ink: "#171717", muted: "#5C5C5C",
          action: "#98251F", "action-hover": "#7D201A", fire: "#E56A16",
          primary: "#FFC400", "primary-hover": "#E6AD00", "on-primary": "#171717", "primary-border": "#966000",
          gold: "#FFC400", "gold-ink": "#98251F", border: "#E5E5E5", subtle: "#F5F5F5",
          "control-border": "#808080", success: "#247044", danger: "#B42318", info: "#275F83",
        },
      },
      fontFamily: {
        brand: ["var(--font-fraunces)", "Georgia", "serif"],
        ui: ["var(--font-manrope)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "brand-mobile": ["2rem", "2.375rem"], "brand-desktop": ["3rem", "3.5rem"],
        "section-mobile": ["1.5rem", "1.875rem"], "section-desktop": ["2rem", "2.5rem"],
        product: ["1.125rem", "1.625rem"],
      },
      borderRadius: { button: "10px", card: "12px", field: "8px" },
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
        "hero-arrival": {
          from: { transform: "scale(1.07)" },
          to: { transform: "scale(1)" },
        },
      },
      animation: {
        "panel-enter": "panel-enter 220ms ease-out",
        "value-change": `value-change 220ms ${decelerate}`,
        "title-reveal": `title-reveal 600ms ${decelerate} both`,
        "dish-reveal": `dish-reveal 400ms ${decelerate} both`,
        "category-line": `category-line 420ms ${decelerate} both`,
        "hero-arrival": `hero-arrival 840ms ${decelerate} both`,
      },
    },
  },
};
export default config;
