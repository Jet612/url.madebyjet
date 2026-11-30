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
        ink: '#111111',
        cream: '#FFF6E5',
        muted: '#5C5648',
        faint: '#A59F90',
        pop: {
          yellow: '#FFD23F',
          pink: '#FF6FA8',
          blue: '#5B8CFF',
          green: '#2ED9A3',
          red: '#FFE1E1',
          'red-strong': '#FFC4C4',
        },
      },
      boxShadow: {
        'pop-sm': '2px 2px 0 0 #111111',
        pop: '4px 4px 0 0 #111111',
        'pop-lg': '6px 6px 0 0 #111111',
      },
      fontFamily: {
        sans: ['var(--font-display)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}
export default config
