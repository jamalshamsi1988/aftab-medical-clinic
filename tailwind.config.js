/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Vazirmatn', 'Tahoma', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef7fb',
          100: '#d6ebf5',
          200: '#aed7ea',
          300: '#79bcdb',
          400: '#3f9dc6',
          500: '#1f81ad',
          600: '#146691',
          700: '#0f5175',
          800: '#0c4160',
          900: '#093349',
          950: '#05202f',
        },
        tealish: {
          50: '#ecfdfa',
          100: '#cffaf1',
          200: '#a0f3e3',
          300: '#66e5d1',
          400: '#2fccb8',
          500: '#16ad9c',
          600: '#0c8a80',
          700: '#0e6e67',
          800: '#105854',
          900: '#114a47',
        },
        sun: {
          50: '#fffaeb',
          100: '#fdf0c4',
          200: '#fbdf88',
          300: '#f8c94c',
          400: '#f5b325',
          500: '#e6930c',
          600: '#c57007',
          700: '#a2500a',
          800: '#843f0f',
          900: '#6d3410',
        },
        mist: '#f3f8fb',
        ink: '#16232e',
      },
      boxShadow: {
        soft: '0 10px 30px -12px rgba(9, 51, 73, 0.18)',
        card: '0 2px 12px -4px rgba(9, 51, 73, 0.12)',
        lift: '0 24px 50px -24px rgba(9, 51, 73, 0.35)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        shimmer: {
          '100%': { transform: 'translateX(-100%)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.9)', opacity: '0.7' },
          '70%': { transform: 'scale(1.6)', opacity: '0' },
          '100%': { opacity: '0' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
        'fade-in': 'fade-in 0.4s ease-out both',
        shimmer: 'shimmer 1.6s infinite',
        'pulse-ring': 'pulse-ring 2.4s ease-out infinite',
      },
    },
  },
  plugins: [],
};
