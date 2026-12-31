/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#eef4fa',
          100: '#d5e4f2',
          200: '#abc9e5',
          300: '#72a4d2',
          400: '#3f7fb9',
          500: '#215f98',
          600: '#16497b',
          700: '#123a63',
          800: '#0e2f52',
          900: '#0B2545',
          950: '#061529',
        },
        ocean: {
          50: '#eff9ff',
          100: '#daf2ff',
          200: '#b8e8ff',
          300: '#78d8ff',
          400: '#32c0fa',
          500: '#0093DD',
          600: '#0284C7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
        brandOrange: {
          50: '#fff7ed',
          100: '#ffedd5',
          200: '#fed7aa',
          300: '#fdba74',
          400: '#fb923c',
          500: '#F97316',
          600: '#ea580c',
          700: '#c2410c',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 10px 30px -12px rgba(11, 37, 69, 0.14)',
        elevated: '0 20px 50px -18px rgba(11, 37, 69, 0.25)',
      },
    },
  },
  plugins: [],
};
