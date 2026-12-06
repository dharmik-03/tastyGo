/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: "#FF5A1F",
          orangeDark: "#E0440F",
          orangeLight: "#FFF2ED",
          green: "#16A34A",
          greenLight: "#ECFDF5",
          dark: "#18181B",
        },
      },
      fontFamily: {
        sans: ["'Plus Jakarta Sans'", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 20px -2px rgba(24, 24, 27, 0.06)",
        cardHover: "0 12px 30px -4px rgba(255, 90, 31, 0.14)",
      },
    },
  },
  plugins: [],
};
