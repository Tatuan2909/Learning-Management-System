/** @type {import('tailwindcss').Config} */
// Màu nhấn "xanh mực": một dải duy nhất cho blue/indigo/violet/purple để bỏ các sắc tím lẫn lộn.
const ink = {
  50: '#f1f4fa',
  100: '#e0e7f3',
  200: '#c3d0e8',
  300: '#97acd5',
  400: '#6884bd',
  500: '#4565a6',
  600: '#2f4f8f',
  700: '#273f72',
  800: '#21345c',
  900: '#1c2b4a',
  950: '#121c31',
};

export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        blue: ink,
        indigo: ink,
        violet: ink,
        purple: ink,
        fuchsia: ink,
      },
      fontFamily: {
        sans: ['"Be Vietnam Pro"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', '"Cascadia Mono"', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}
