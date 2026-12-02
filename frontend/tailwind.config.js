/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#F78D7D',
          dark: '#FFF9F7',
          card: '#FFFFFF',
          border: '#FFCCBB',
          muted: '#947481',
          surface: '#FFF1EC',
          blue: '#9BB9C3',
          mauve: '#CB9897',
          ink: '#3F3438',
          success: '#6E929B',
          warning: '#CB9897',
          danger: '#C96961',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
