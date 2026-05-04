import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          yellow: '#eab308',
          dark: '#1b222b',
          muted: '#6c727b',
          teal: '#43877e',
        },
        profile: {
          a: '#E24B4A',
          b: '#BA7517',
          c: '#1D9E75',
        },
      },
    },
  },
  plugins: [],
}

export default config
