/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta de colores para un perfil de ingeniería y soporte
        dark: "#020617",     // Fondo casi negro (Slate 950)
        primary: "#38bdf8",  // Azul cielo para resaltar tecnología
        secondary: "#94a3b8" // Gris para textos secundarios
      }
    },
  },
  plugins: [],
}