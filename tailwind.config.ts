import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        plum: {
          50: '#f8f5fb',
          100: '#efe8f6',
          200: '#dfd2ed',
          300: '#c6afdf',
          500: '#7e57a5',
          600: '#68438d',
          700: '#533473',
          800: '#3f2757',
          900: '#2b1a3c',
        },
        tealcalm: {
          50: '#f1f9f8',
          100: '#d9efec',
          500: '#2d7a74',
          600: '#22615c',
          700: '#1a4c48',
        },
        warm: {
          50: '#faf8f5',
          100: '#f3efe8',
          200: '#e6dfd4',
          300: '#cfc4b4',
          700: '#4a433b',
          900: '#24201b',
        },
      },
      fontFamily: {
        sans: ['"Noto Sans Ethiopic"', 'system-ui', '-apple-system', 'sans-serif'],
        dyslexic: ['"Comic Sans MS"', '"OpenDyslexic"', 'Verdana', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
