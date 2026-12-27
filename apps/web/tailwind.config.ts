import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        surface: {
          primary: '#FFFFFF',
          secondary: '#FAF8F5',
          subtle: '#F3EFE9',
        },
        ink: {
          primary: '#1A1917',
          secondary: '#6B6860',
          muted: '#8C887E',
        },
        saffron: {
          DEFAULT: '#D95D1E',
          hover: '#B84B14',
          soft: '#FDF3ED',
          border: '#F3CEBA',
        },
        status: {
          success: '#1F6E43',
          successBg: '#ECF7F0',
          warning: '#B45309',
          warningBg: '#FEF7EC',
          danger: '#B91C1C',
          dangerBg: '#FEF2F2',
        },
      },
      fontFamily: {
        sans: ['"Times New Roman"', 'Times', '"Nirmala UI"', 'sans-serif'],
        mono: ['"Times New Roman"', 'Times', '"Nirmala UI"', 'sans-serif'],
      },
      borderColor: {
        hairline: 'rgba(26, 25, 23, 0.09)',
      },
      boxShadow: {
        card: '0 1px 2px rgba(26, 25, 23, 0.04)',
        elevated: '0 4px 12px rgba(26, 25, 23, 0.06)',
      },
    },
  },
  plugins: [],
};

export default config;

