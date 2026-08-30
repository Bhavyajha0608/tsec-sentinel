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
        tsec: {
          navy: '#1E3A5F',
          darkNavy: '#0F1E33',
          lightNavy: '#2D5282',
          primary: '#1E3A5F',
          primaryHover: '#162C47',
          steel: '#2563EB',
          accent: '#0D9488',
          slate: '#334155'
        },
        cream: {
          50: '#FDFCF9',
          100: '#FAF8F5',
          200: '#F5F1E8',
          300: '#EDE6D8',
          bg: '#FAF8F5',
          card: '#FFFFFF',
          border: '#ECE7DD',
          hover: '#F2ECE1'
        },
        chrome: {
          header: '#0E1A2C',
          sidebar: '#0B1524',
          border: '#1A293E',
          card: '#132238'
        },
        risk: {
          low: '#15803D',
          lowBg: '#F0FDF4',
          lowBorder: '#BBF7D0',
          medium: '#B45309',
          mediumBg: '#FEFCE8',
          mediumBorder: '#FEF08A',
          high: '#C2410C',
          highBg: '#FFF7ED',
          highBorder: '#FED7AA',
          critical: '#B91C1C',
          criticalBg: '#FEF2F2',
          criticalBorder: '#FECACA'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Manrope', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '16px',
        '3xl': '24px'
      }
    },
  },
  plugins: [],
}
