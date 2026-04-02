/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        nw: {
          bg: '#060e18',
          'bg-alt': '#0a1628',
          surface: 'rgba(10,18,28,0.7)',
          border: 'rgba(255,255,255,0.06)',
          accent: '#00e5a0',
          blue: '#3b82f6',
          violet: '#8b5cf6',
          warning: '#f59e0b',
          danger: '#e74c3c',
          text: '#e0e8f0',
          'text-secondary': '#6b8090',
          'text-muted': '#4a6878',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        pulse: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 4px 1px currentColor' },
          '50%': { boxShadow: '0 0 12px 4px currentColor' },
        },
      },
    },
  },
  plugins: [],
};
