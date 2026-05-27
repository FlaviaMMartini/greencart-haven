/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0b6434',
        'primary-light': '#c6ead7',
        secondary: '#FAB528',
        accent: '#F95B3B',
        'background-page': '#F2F2F2',
        'text-muted': '#7E7E7E',
        'text-light': '#B6B6B6',
        'border-light': '#ECECEC',
      },
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
      },
      screens: {
        sm: '576px',
        md: '768px',
        lg: '1200px',
        xl: '1440px',
      },
    },
  },
  plugins: [],
};
