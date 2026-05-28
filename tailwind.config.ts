import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // VECTR design system — spec v1
        'bg-primary':   '#0D0D0D',
        'bg-secondary': '#141414',
        'bg-card':      '#1A1A1A',
        'bg-elevated':  '#222222',
        border:         '#2A2A2A',
        'accent-green':        '#4A6741',
        'accent-green-bright': '#6B9E60',
        'accent-amber':        '#C8842A',
        'text-primary':   '#F0F0EC',
        'text-secondary': '#8A8A85',
        'text-data':      '#E8E0C8',
        titanium:         '#9A9A9F',
      },
      fontFamily: {
        heading: ['var(--font-sora)', 'system-ui', 'sans-serif'],
        body:    ['var(--font-inter-tight)', 'Inter', 'system-ui', 'sans-serif'],
        data:    ['var(--font-orbitron)', 'monospace'],
      },
      animation: {
        'scan-line':  'scanLine 4s linear infinite',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'count-up':   'countUp 0.4s ease-out forwards',
      },
      keyframes: {
        scanLine: {
          '0%':   { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
        pulseGlow: {
          '0%, 100%': { opacity: '0.6' },
          '50%':      { opacity: '1' },
        },
      },
      boxShadow: {
        'glow-green': '0 0 12px rgba(107, 158, 96, 0.4)',
        'glow-amber': '0 0 12px rgba(200, 132, 42, 0.4)',
        'card-hover': '0 0 0 1px rgba(107, 158, 96, 0.3), 0 8px 32px rgba(0,0,0,0.6)',
      },
    },
  },
  plugins: [],
};

export default config;
