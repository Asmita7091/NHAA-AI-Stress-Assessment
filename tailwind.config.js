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
        gov: {
          red: {
            DEFAULT: '#DC2626', // Primary Red
            hover: '#B91C1C',
            dark: '#991B1B',
            light: '#FEF2F2',
            border: '#FCA5A5',
          },
          navy: '#1E293B',
          gray: {
            50: '#F8FAFC',
            100: '#F1F5F9',
            200: '#E2E8F0',
            300: '#CBD5E1',
            600: '#475569',
            700: '#334155',
            800: '#1E293B',
            900: '#0F172A',
          }
        },
        risk: {
          low: {
            bg: '#DCFCE7',
            text: '#166534',
            border: '#86EFAC',
            fill: '#22C55E'
          },
          moderate: {
            bg: '#FEF9C3',
            text: '#854D0E',
            border: '#FDE047',
            fill: '#EAB308'
          },
          high: {
            bg: '#FFEDD5',
            text: '#9A3412',
            border: '#FDBA74',
            fill: '#F97316'
          },
          critical: {
            bg: '#FEE2E2',
            text: '#991B1B',
            border: '#FCA5A5',
            fill: '#EF4444'
          }
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
