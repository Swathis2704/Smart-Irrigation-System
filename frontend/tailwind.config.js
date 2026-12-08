/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        agri: {
          950: '#0B2419',
          900: '#133A29',
          800: '#1B4D38',
          700: '#216347',
          600: '#2A7B58',
          500: '#38996E',
          400: '#52B788',
          300: '#84D1AD',
          200: '#B7E4C7',
          100: '#D8F3DC',
          50: '#EFFAF1',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          muted: '#F6F8F7',
          subtle: '#EEF2F0',
          border: '#E2E8E5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(19, 58, 41, 0.06), 0 1px 2px -1px rgba(19, 58, 41, 0.04)',
        'card-hover': '0 8px 20px -4px rgba(19, 58, 41, 0.09), 0 2px 6px -1px rgba(19, 58, 41, 0.05)',
      },
      borderRadius: {
        card: '0.875rem',
      },
    },
  },
  plugins: [],
};
