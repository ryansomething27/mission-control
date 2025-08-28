/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'mission-dark': '#0a0a0a',
        'mission-panel': '#111',
        'mission-card': '#1a1a1a',
        'mission-border': '#333',
        'mission-blue': '#4a9eff',
        'mission-selected': '#1e3a5f',
      },
      animation: {
        'pulse': 'pulse 2s infinite',
        'fadeIn': 'fadeIn 0.3s ease-in',
      },
      keyframes: {
        fadeIn: {
          'from': { opacity: '0', transform: 'translateY(10px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        }
      }
    },
  },
  plugins: [],
}
