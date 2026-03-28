/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'hsl(222 47% 11%)',
        foreground: 'hsl(210 40% 98%)',
        card: 'hsl(217 33% 17%)',
        'card-foreground': 'hsl(210 40% 98%)',
        primary: 'hsl(217 91% 60%)',
        'primary-foreground': 'hsl(222 47% 11%)',
        secondary: 'hsl(217 33% 17%)',
        'secondary-foreground': 'hsl(210 40% 98%)',
        muted: 'hsl(217 33% 17%)',
        'muted-foreground': 'hsl(215 20% 65%)',
        accent: 'hsl(217 33% 17%)',
        'accent-foreground': 'hsl(210 40% 98%)',
        destructive: 'hsl(0 63% 31%)',
        'destructive-foreground': 'hsl(210 40% 98%)',
        border: 'hsl(217 33% 25%)',
        input: 'hsl(217 33% 25%)',
        ring: 'hsl(217 91% 60%)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
      },
      keyframes: {
        glow: {
          '0%': { boxShadow: '0 0 5px hsl(217 91% 60%), 0 0 10px hsl(217 91% 60%)' },
          '100%': { boxShadow: '0 0 10px hsl(217 91% 60%), 0 0 20px hsl(217 91% 60%)' },
        },
      },
    },
  },
  plugins: [],
};
