/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FAF7F2',
          100: '#F5EFE6',
          200: '#E8E0D5',
          300: '#D4C5B0',
        },
        navy: {
          DEFAULT: '#1E2D4E',
          dark: '#141E35',
          light: '#2A3F6F',
        },
        amber: {
          DEFAULT: '#D4A853',
          light: '#E8C07D',
          dark: '#B8892E',
        },
        success: '#2E7D52',
        danger: '#C0392B',
        warning: '#E67E22',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      borderRadius: {
        xl: '12px',
        '2xl': '16px',
      },
      boxShadow: {
        cream: '0 4px 20px rgba(180, 150, 100, 0.12)',
        'cream-lg': '0 8px 40px rgba(180, 150, 100, 0.18)',
        navy: '0 4px 20px rgba(30, 45, 78, 0.15)',
      },
    },
  },
  plugins: [],
}
