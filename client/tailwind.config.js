/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#E8EDF4',
          100: '#C5D0E3',
          200: '#9BAFC9',
          300: '#708EAF',
          400: '#4F759B',
          500: '#2E5C87',
          600: '#1A4A74',
          700: '#0F2D52',
          800: '#0A1F3A',
          900: '#051222',
        },
        teal: {
          50: '#E6F7F1',
          100: '#C0ECDB',
          200: '#96E0C3',
          300: '#6CD4AB',
          400: '#4DCB99',
          500: '#1D9E75',
          600: '#198D68',
          700: '#147A5A',
          800: '#10664B',
          900: '#0A4533',
        },
        surface: '#F8F7F4',
        danger: '#C0392B',
        warning: '#D97706',
      },
      fontFamily: {
        serif: ['"DM Serif Display"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
};
