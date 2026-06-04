/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        'lavender-50': '#f7f1ff',
        'lavender-100': '#efe5ff',
        'lavender-300': '#c7a8ff',
        'lavender-500': '#9a65ff',
        'lavender-700': '#6b3fd2',
        'ink-900': '#1d1240',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Sora"', '"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        luxe: '0 20px 45px -24px rgba(123, 58, 237, 0.45)',
        card: '0 24px 60px -40px rgba(30, 16, 79, 0.35)',
      },
      backgroundImage: {
        'hero-glow':
          'radial-gradient(circle at 10% 15%, rgba(227, 206, 255, 0.8) 0%, rgba(255, 255, 255, 0.45) 45%, transparent 70%), radial-gradient(circle at 85% 10%, rgba(255, 183, 227, 0.7) 0%, transparent 55%), linear-gradient(118deg, rgba(250, 246, 255, 1) 0%, rgba(255, 255, 255, 1) 45%, rgba(248, 238, 255, 1) 100%)',
      },
    },
  },
  plugins: [],
}
