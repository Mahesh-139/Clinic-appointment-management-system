/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Core clinic palette — premium teal for trust, warm accent for CTAs.
        clinic: {
          25:  "#f5fdfb",
          50:  "#eefbf8",
          100: "#d5f3ec",
          200: "#ade7db",
          300: "#7ad5c4",
          400: "#48bba8",
          500: "#289e8d",
          600: "#1c7f72",
          700: "#1a655c",
          800: "#19514a",
          900: "#18433e",
          950: "#0d2825",
        },
        accent: {
          400: "#f4a462",
          500: "#ee8b3a",
          600: "#dd722a",
        },
        // Richer slate shades for premium depth
        slate: {
          25:  "#fafcff",
          50:  "#f8fafc",
          100: "#f1f5f9",
          200: "#e2e8f0",
          300: "#cbd5e1",
          400: "#94a3b8",
          500: "#64748b",
          600: "#475569",
          700: "#334155",
          800: "#1e293b",
          900: "#0f172a",
          950: "#020617",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      backgroundImage: {
        "gradient-glass": "linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)",
        "gradient-clinic": "linear-gradient(135deg, #1c7f72 0%, #18433e 100%)",
        "gradient-clinic-soft": "linear-gradient(135deg, #eefbf8 0%, #d5f3ec 50%, #f8fafc 100%)",
        "gradient-hero": "radial-gradient(ellipse 80% 60% at 50% -10%, rgba(40,158,141,0.15) 0%, transparent 60%)",
        "gradient-mesh": "radial-gradient(at 40% 20%, rgba(28,127,114,0.08) 0px, transparent 50%), radial-gradient(at 80% 0%, rgba(72,187,168,0.06) 0px, transparent 50%), radial-gradient(at 0% 50%, rgba(26,101,92,0.05) 0px, transparent 50%)",
      },
      boxShadow: {
        "glass": "0 4px 24px -2px rgba(15,23,42,0.08), 0 1px 2px rgba(15,23,42,0.04)",
        "glass-sm": "0 2px 12px -1px rgba(15,23,42,0.06), 0 1px 2px rgba(15,23,42,0.03)",
        "glass-lg": "0 8px 40px -4px rgba(15,23,42,0.12), 0 2px 4px rgba(15,23,42,0.06)",
        "clinic": "0 4px 24px -4px rgba(28,127,114,0.25)",
        "clinic-lg": "0 8px 40px -4px rgba(28,127,114,0.35)",
        "inner-white": "inset 0 1px 0 rgba(255,255,255,0.15)",
      },
      backdropBlur: {
        xs: "2px",
      },
      animation: {
        "float": "float 6s ease-in-out infinite",
        "float-delayed": "float 6s ease-in-out 2s infinite",
        "float-slow": "float 8s ease-in-out infinite",
        "pulse-slow": "pulse 4s ease-in-out infinite",
        "spin-slow": "spin 20s linear infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-12px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
