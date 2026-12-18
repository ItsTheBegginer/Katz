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
        background: '#0f172a',
        surface: '#1e293b',
        accent: '#38bdf8',
        frost: '#f0f9ff',
        'text-primary': '#f1f5f9',
        'text-muted': '#94a3b8',
        'badge-sample': '#f59e0b',
        'badge-live': '#22c55e',
      },
    },
  },
  plugins: [],
}
export default config
