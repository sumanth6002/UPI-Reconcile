/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0fdf4',
          100: '#dcfce7',
          500: '#10b981',
          600: '#059669',
          700: '#047857',
          800: '#065f46',
          900: '#064e3b',
        },
        matched: {
          bg: '#ecfdf5',
          text: '#065f46',
          border: '#a7f3d0'
        },
        review: {
          bg: '#fffbeb',
          text: '#92400e',
          border: '#fde68a'
        },
        mismatch: {
          bg: '#fff7ed',
          text: '#9a3412',
          border: '#fed7aa'
        },
        missing: {
          bg: '#fef2f2',
          text: '#991b1b',
          border: '#fecaca'
        },
        duplicate: {
          bg: '#f5f3ff',
          text: '#5b21b6',
          border: '#ddd6fe'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace']
      }
    },
  },
  plugins: [],
}
