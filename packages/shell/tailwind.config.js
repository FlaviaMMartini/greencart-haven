/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#0b6434',
        'primary-light': '#c6ead7',
        'primary-lighter': '#DEF9EC',
        secondary: '#FAB528',
        accent: '#F95B3B',
        background: '#FFFFFF',
        'background-page': '#F2F2F2',
        'background-footer': '#c6ead7',
        'text-muted': '#7E7E7E',
        'text-light': '#B6B6B6',
        border: '#0b6434',
        'border-light': '#ECECEC',
      },
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
      },
      fontSize: {
        xs: '12px',
        sm: '14px',
        base: '16px',
        'nav-link': '20px',
        'product-title': '24px',
        'footer-link': '24px',
        'button-text': '20px',
        'footer-heading': '28px',
        'section-heading': '48px',
      },
      borderRadius: {
        sm: '5px',
        md: '8px',
        lg: '10px',
      },
      boxShadow: {
        header: '0px 4px 4px 0px rgba(0,0,0,0.25)',
        card: '0 1px 13px rgba(0, 0, 0, 0.05)',
        'card-hover': '0 4px 24px rgba(0, 0, 0, 0.10)',
        modal: '0 8px 32px rgba(0, 0, 0, 0.18)',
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
