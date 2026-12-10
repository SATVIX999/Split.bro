/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          bg: '#07111f',
          surface: '#0f172a',
          blue: '#38bdf8',
          blueDark: '#2563eb',
          purple: '#8b5cf6',
          green: '#4ade80',
        },
      },
    },
  },
  plugins: [],
};
