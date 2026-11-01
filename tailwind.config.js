/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        chitkara: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          500: '#f43f5e',
          600: '#e11d48',
          700: '#be123c',
          800: '#9f1239',
          900: '#881337',
          primary: '#d32f2f', // Chitkara iconic red
          dark: '#1e293b',
          blue: '#1e40af',
          lightBlue: '#3b82f6',
        }
      }
    },
  },
  plugins: [],
}

