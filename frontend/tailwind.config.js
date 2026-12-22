export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: { extend: {
    colors: { navy: { 950: "#050d1a", 900: "#0a1628", 800: "#0f2140", 700: "#16315c" }, teal: { 400: "#2dd4bf", 500: "#14b8a6", 600: "#0d9488" } },
    fontFamily: { sans: ["Inter", "system-ui", "Segoe UI", "sans-serif"] },
    keyframes: { fadeUp: { from: { opacity: 0, transform: "translateY(10px)" }, to: { opacity: 1, transform: "none" } } },
    animation: { fadeUp: "fadeUp .45s ease both" },
  } },
  plugins: [],
};
