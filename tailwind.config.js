/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{ts,tsx,html}'],
  theme: {
    extend: {
      colors: {
        surface: {
          DEFAULT: '#0f0f0f',
          1: '#161616',
          2: '#1e1e1e',
          3: '#252525',
          4: '#2e2e2e',
        },
        accent: {
          gold: '#c9a84c',
          ember: '#d4603a',
          sage: '#6b8f71',
          slate: '#6b7fa3',
          lavender: '#8b7ab8',
        },
        text: {
          primary: '#e8e6e3',
          secondary: '#a8a5a0',
          muted: '#5a5855',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        serif: ['Georgia', 'serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      animation: {
        'ring-fill': 'ring-fill 1s ease-out forwards',
        'fade-up': 'fade-up 0.4s ease-out',
        'slide-in': 'slide-in 0.3s ease-out',
      },
      keyframes: {
        'ring-fill': {
          from: { 'stroke-dashoffset': '100' },
          to: { 'stroke-dashoffset': 'var(--target-offset)' },
        },
        'fade-up': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in': {
          from: { opacity: '0', transform: 'translateX(-8px)' },
          to: { opacity: '1', transform: 'translateX(0)' },
        }
      }
    },
  },
  plugins: [],
}
