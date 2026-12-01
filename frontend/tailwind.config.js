/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1B294B',
          secondary: '#263B62',
        },
        teal: {
          DEFAULT: '#128B8C',
          dark: '#0E7071',
          light: '#E6F4F4',
        },
        accent: {
          DEFAULT: '#F2A65A',
          light: '#FEF4E8',
        },
        surface: '#F7F8FC',
        ink: {
          DEFAULT: '#202B40',
          secondary: '#718096',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(27, 41, 75, 0.06)',
        'card-hover': '0 12px 28px -4px rgba(27, 41, 75, 0.12)',
      },
    },
  },
  plugins: [],
};
