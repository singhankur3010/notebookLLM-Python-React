/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', 'system-ui', 'sans-serif'],
        mono: ['Geist Mono', 'monospace'],
        display: ['"Cabinet Grotesk"', 'system-ui', 'sans-serif'],
      },
      colors: {
        void: '#080B0F',
        surface: '#0D1117',
        elevated: '#161B22',
        border: '#21262D',
        'border-subtle': '#161B22',
        muted: '#8B949E',
        accent: '#58A6FF',
        'accent-glow': '#388BFD',
        success: '#3FB950',
        warning: '#D29922',
        danger: '#F85149',
        'text-primary': '#E6EDF3',
        'text-secondary': '#8B949E',
        'text-tertiary': '#484F58',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-right': 'slideRight 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'typing': 'typing 1.2s steps(3) infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideRight: { from: { opacity: '0', transform: 'translateX(-12px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
        pulseGlow: { '0%, 100%': { opacity: '1' }, '50%': { opacity: '0.4' } },
        shimmer: { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        typing: { '0%, 100%': { content: '"●"' }, '33%': { content: '"●●"' }, '66%': { content: '"●●●"' } },
      },
      boxShadow: {
        'glow-sm': '0 0 12px rgba(88, 166, 255, 0.15)',
        'glow-md': '0 0 24px rgba(88, 166, 255, 0.2)',
        'glow-lg': '0 0 48px rgba(88, 166, 255, 0.25)',
        'card': '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
        'elevated': '0 4px 16px rgba(0,0,0,0.5)',
      },
    },
  },
  plugins: [],
}
