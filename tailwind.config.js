/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        space:   '#080B12',
        navy:    '#0F1420',
        softdark:'#151B28',
        elevated:'#1C2433',
        cyan:    '#22D3EE',
        violet:  '#8B5CF6',
        mint:    '#2DD4BF',
        emerald: '#34D399',
        amber:   '#FBBF24',
        coral:   '#FB7185',
        slate:   '#94A3B8',
        muted:   '#64748B',
        subtle:  '#263244',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.4s cubic-bezier(0.16,1,0.3,1)',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16,1,0.3,1)',
        'scale-in': 'scaleIn 0.3s cubic-bezier(0.16,1,0.3,1)',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
      },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [require('@tailwindcss/forms')],
};
