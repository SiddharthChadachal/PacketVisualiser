/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'packet-blue': '#3b82f6',
        'packet-green': '#10b981',
        'packet-purple': '#8b5cf6',
        'packet-orange': '#f59e0b',
      },
    },
  },
  plugins: [],
}
