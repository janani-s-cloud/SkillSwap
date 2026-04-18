/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          light: '#4f46e5', // indigo-600
          dark: '#22d3ee', // cyan-400
          hoverLight: '#4338ca', // indigo-700
          hoverDark: '#06b6d4'   // cyan-500
        }
      },
      fontFamily: {
        'body': ['Inter', 'system-ui', 'sans-serif'],
        'sans': ['Inter', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: [],
}
