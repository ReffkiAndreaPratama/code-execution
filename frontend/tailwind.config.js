/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        bg: {
          primary:   '#0F172A',
          secondary: '#1E293B',
          tertiary:  '#334155',
        },
        accent: {
          DEFAULT: '#3B82F6',
          hover:   '#2563EB',
          light:   '#60A5FA',
        },
        success: '#22C55E',
        error:   '#EF4444',
        warning: '#F59E0B',
        muted:   '#64748B',
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'Cascadia Code', 'monospace'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'progress-bar': 'progress-bar 8s ease-out forwards',
        'fade-in':      'fade-in 0.15s ease-out',
        'slide-in':     'slide-in-right 0.15s ease-out',
      },
      keyframes: {
        'progress-bar': {
          '0%':   { width: '0%',   opacity: '1' },
          '70%':  { width: '85%',  opacity: '1' },
          '100%': { width: '100%', opacity: '0' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
        'slide-in-right': {
          from: { opacity: '0', transform: 'translateX(8px)' },
          to:   { opacity: '1', transform: 'translateX(0)' },
        },
      },
      boxShadow: {
        'glow-accent': '0 0 20px rgba(59, 130, 246, 0.15)',
        'glow-success': '0 0 20px rgba(34, 197, 94, 0.15)',
      },
    },
  },
  plugins: [],
};
