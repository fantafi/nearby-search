import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        atlas: {
          ink: '#172026',
          muted: '#65717b',
          line: '#dbe6ea',
          canvas: '#f7f9fb',
          sky: '#eaf5fb',
          teal: '#0c8b7f',
          tealDark: '#08665f',
          tealSoft: '#e6f7f4',
          coral: '#ff765e',
          blue: '#2f6fe4',
          amber: '#f2a13b',
        },
      },
      boxShadow: {
        atlas: '0 18px 46px rgba(29, 42, 53, 0.13)',
        'atlas-soft': '0 12px 32px rgba(29, 42, 53, 0.08)',
      },
      borderRadius: {
        atlas: '14px',
        'atlas-lg': '18px',
      },
    },
  },
  plugins: [],
} satisfies Config;
