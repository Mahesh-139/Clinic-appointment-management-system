/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // Image 2 Dark Teal & Slate Blue Palette
        tealx: {
          950: "#031716", // Primary background
          900: "#032F30", // Secondary background & dark surfaces
          800: "#074B4E",
          700: "#0A7075", // Primary teal
          600: "#0C969C", // Accent teal
          500: "#14AEB4",
          400: "#6BA3BE", // Soft blue highlight
          300: "#97C3D6",
          200: "#C5DEE9",
          100: "#E4F0F5",
        },
        slatex: {
          900: "#152B36",
          800: "#1E3B4A",
          700: "#274D60", // Slate blue
          600: "#37657B",
          500: "#548196",
          400: "#89AAB9",
          300: "#B8CDD7",
          200: "#D7E5EC",
          100: "#EEF5F8",
        },
        // Map brand & clinic aliases to the Image 2 teal palette for consistency
        brand: {
          25:  "#f2f9fa",
          50:  "#e4f3f4",
          100: "#c3e4e6",
          200: "#93cfd3",
          300: "#6BA3BE",
          400: "#38b3b8",
          500: "#0C969C",
          600: "#0A7075",
          700: "#07565A",
          800: "#053F41",
          900: "#032F30",
          950: "#031716",
        },
        clinic: {
          25:  "#f2f9fa",
          50:  "#e4f3f4",
          100: "#c3e4e6",
          200: "#93cfd3",
          300: "#6BA3BE",
          400: "#38b3b8",
          500: "#0C969C",
          600: "#0A7075",
          700: "#07565A",
          800: "#053F41",
          900: "#032F30",
          950: "#031716",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem",
      },
      backgroundImage: {
        "gradient-atmosphere":
          "radial-gradient(ellipse 90% 70% at 15% 10%, rgba(12,150,156,0.18) 0%, transparent 55%), radial-gradient(ellipse 80% 60% at 85% 20%, rgba(39,77,96,0.32) 0%, transparent 60%), linear-gradient(155deg, #031716 0%, #032F30 48%, #06252B 78%, #031716 100%)",
        "gradient-teal":
          "linear-gradient(135deg, #0A7075 0%, #0C969C 100%)",
        "gradient-teal-soft":
          "linear-gradient(135deg, rgba(10,112,117,0.28) 0%, rgba(39,77,96,0.24) 100%)",
        "gradient-glass-dark":
          "linear-gradient(145deg, rgba(3,47,48,0.68) 0%, rgba(39,77,96,0.34) 100%)",
      },
      boxShadow: {
        "glass":
          "0 18px 44px -14px rgba(0, 10, 10, 0.65), 0 4px 14px -2px rgba(3, 23, 22, 0.45), inset 0 1px 0 rgba(107, 163, 190, 0.22)",
        "glass-sm":
          "0 8px 24px -8px rgba(0, 10, 10, 0.50), 0 2px 6px rgba(3, 23, 22, 0.35), inset 0 1px 0 rgba(107, 163, 190, 0.16)",
        "glass-lg":
          "0 26px 64px -16px rgba(0, 8, 8, 0.78), 0 10px 24px -4px rgba(3, 23, 22, 0.55), inset 0 1px 0 rgba(107, 163, 190, 0.28)",
        "teal-glow": "0 10px 28px -6px rgba(12, 150, 156, 0.45)",
        "teal-glow-lg": "0 14px 36px -6px rgba(12, 150, 156, 0.60)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
