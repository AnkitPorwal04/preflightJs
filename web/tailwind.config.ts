import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#05060a',
        surface: '#0f1118',
        muted: '#1b1f2b',
        accent: '#5de4c7',
        warn: '#ffc857',
        fail: '#ff6b6b',
      },
    },
  },
  plugins: [],
};

export default config;

