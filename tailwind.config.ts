import type { Config } from "tailwindcss";

const config: Config = {
  // Apply hover: styles only on devices that can really hover, so taps never leave a "stuck" hover state.
  future: { hoverOnlyWhenSupported: true },
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./config/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1.25rem", sm: "1.5rem", lg: "2rem" },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        navy: { DEFAULT: "#14243D", 700: "#1C3152", 900: "#0E1A2D" },
        teal: { DEFAULT: "#008F83", 600: "#007A70", 700: "#00675F", 50: "#E6F4F2" },
        ivory: "#FAF8F3",
        sage: "#E7EDE3",
        muted: "#64748B",
        line: "#E2E8E5",
      },
      fontFamily: {
        sans: ["var(--font-poppins)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      fontSize: {
        hero: ["clamp(2.25rem, 1.35rem + 3.9vw, 4.5rem)", { lineHeight: "1.05", letterSpacing: "-0.035em" }],
        section: ["clamp(1.75rem, 1.3rem + 1.9vw, 3rem)", { lineHeight: "1.12", letterSpacing: "-0.03em" }],
        lead: ["clamp(1rem, 0.95rem + 0.25vw, 1.125rem)", { lineHeight: "1.7" }],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(20,36,61,0.04), 0 12px 32px -12px rgba(20,36,61,0.12)",
        lift: "0 2px 4px rgba(20,36,61,0.04), 0 24px 48px -16px rgba(20,36,61,0.22)",
        form: "0 1px 0 rgba(255,255,255,0.8) inset, 0 30px 60px -24px rgba(20,36,61,0.28), 0 2px 6px rgba(20,36,61,0.05)",
      },
      // Single stacking scale (page content stays at auto/0):
      //   cta < backdrop < header (+ mobile menu panel) < banner < skip-link
      zIndex: {
        cta: "30",
        backdrop: "40",
        header: "50",
        banner: "60",
        skip: "100",
      },
      borderRadius: {
        "4xl": "2rem",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(18px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        settle: {
          "0%": { transform: "scale(1.045)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        rise: "rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
        settle: "settle 1.6s cubic-bezier(0.22, 1, 0.36, 1) both",
      },
    },
  },
  plugins: [],
};

export default config;
