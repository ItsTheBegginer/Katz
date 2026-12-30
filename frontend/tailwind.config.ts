import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: '#0a0f1e',
        surface: '#111827',
        accent: '#38bdf8',
        'katz-indigo': '#6366f1',
        success: '#10b981',
        warning: '#f59e0b',
        frost: '#f0f9ff',
        'text-primary': '#f1f5f9',
        'text-muted': '#64748b',
        'badge-sample': '#f59e0b',
        'badge-live': '#10b981',
        'card-border': 'rgba(255,255,255,0.08)',
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(135deg, #0a0f1e 0%, #0f172a 50%, #1a1040 100%)',
      },
      boxShadow: {
        'glow-blue': '0 0 20px rgba(56,189,248,0.15)',
        'glow-green': '0 0 20px rgba(16,185,129,0.20)',
        'glow-amber': '0 0 20px rgba(245,158,11,0.20)',
        'glow-katz-indigo': '0 0 20px rgba(99,102,241,0.20)',
        'card': '0 4px 24px rgba(0,0,0,0.4)',
        'card-hover': '0 8px 32px rgba(56,189,248,0.10)',
      },
      animation: {
        'gradient-shift': 'gradientShift 8s ease infinite',
        'snow-drift-1': 'snowDrift1 12s linear infinite',
        'snow-drift-2': 'snowDrift2 15s linear infinite',
        'snow-drift-3': 'snowDrift3 10s linear infinite',
        'snow-drift-4': 'snowDrift4 18s linear infinite',
        'snow-drift-5': 'snowDrift5 13s linear infinite',
        'snow-drift-6': 'snowDrift6 16s linear infinite',
        'snow-drift-7': 'snowDrift7 11s linear infinite',
        'snow-drift-8': 'snowDrift8 14s linear infinite',
        'fade-in': 'fadeIn 0.5s ease forwards',
        'slide-up': 'slideUp 0.4s ease forwards',
        'bounce-dot': 'bounceDot 1.4s ease-in-out infinite',
        'pulse-dot': 'pulseDot 2s ease-in-out infinite',
        'skeleton': 'skeleton 1.5s ease-in-out infinite',
      },
      keyframes: {
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        snowDrift1: {
          '0%': { transform: 'translateY(-10vh) translateX(0px)', opacity: '0' },
          '10%': { opacity: '1' },
          '90%': { opacity: '0.6' },
          '100%': { transform: 'translateY(110vh) translateX(30px)', opacity: '0' },
        },
        snowDrift2: {
          '0%': { transform: 'translateY(-10vh) translateX(0px)', opacity: '0' },
          '10%': { opacity: '0.8' },
          '90%': { opacity: '0.4' },
          '100%': { transform: 'translateY(110vh) translateX(-40px)', opacity: '0' },
        },
        snowDrift3: {
          '0%': { transform: 'translateY(-10vh) translateX(0px)', opacity: '0' },
          '10%': { opacity: '0.9' },
          '90%': { opacity: '0.5' },
          '100%': { transform: 'translateY(110vh) translateX(20px)', opacity: '0' },
        },
        snowDrift4: {
          '0%': { transform: 'translateY(-10vh) translateX(0px)', opacity: '0' },
          '10%': { opacity: '0.7' },
          '100%': { transform: 'translateY(110vh) translateX(-25px)', opacity: '0' },
        },
        snowDrift5: {
          '0%': { transform: 'translateY(-10vh) translateX(0px)', opacity: '0' },
          '10%': { opacity: '0.6' },
          '100%': { transform: 'translateY(110vh) translateX(50px)', opacity: '0' },
        },
        snowDrift6: {
          '0%': { transform: 'translateY(-10vh) translateX(0px)', opacity: '0' },
          '10%': { opacity: '0.8' },
          '100%': { transform: 'translateY(110vh) translateX(-15px)', opacity: '0' },
        },
        snowDrift7: {
          '0%': { transform: 'translateY(-10vh) translateX(0px)', opacity: '0' },
          '10%': { opacity: '0.5' },
          '100%': { transform: 'translateY(110vh) translateX(35px)', opacity: '0' },
        },
        snowDrift8: {
          '0%': { transform: 'translateY(-10vh) translateX(0px)', opacity: '0' },
          '10%': { opacity: '0.7' },
          '100%': { transform: 'translateY(110vh) translateX(-20px)', opacity: '0' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        bounceDot: {
          '0%, 80%, 100%': { transform: 'translateY(0)' },
          '40%': { transform: 'translateY(-8px)' },
        },
        pulseDot: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '0.5', transform: 'scale(0.8)' },
        },
        skeleton: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
export default config
