/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF5E4',
        paper: '#F8E8CF',
        tangerine: '#E99A40',
        burnt: '#C97835',
        olive: '#82946A',
        forest: '#45634A',
        rose: '#D6A19A',
        brown: '#795139',
        night: '#243447',
        ink: '#3B2A20',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        hand: ['Caveat', 'cursive'],
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 18px 45px -22px rgba(121, 81, 57, 0.45)',
        card: '0 12px 30px -16px rgba(70, 45, 28, 0.35)',
        lift: '0 24px 55px -22px rgba(70, 45, 28, 0.5)',
        glow: '0 0 30px rgba(233, 154, 64, 0.55)',
      },
      borderRadius: {
        blob: '2rem 2.6rem 2rem 2.6rem',
        '4xl': '2.25rem',
      },
      keyframes: {
        drift: {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(26px)' },
        },
        sway: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
        floaty: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        steam: {
          '0%': { transform: 'translateY(0) scaleX(1)', opacity: '0' },
          '35%': { opacity: '0.75' },
          '100%': { transform: 'translateY(-30px) scaleX(1.4)', opacity: '0' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.25', transform: 'scale(0.85)' },
          '50%': { opacity: '1', transform: 'scale(1.1)' },
        },
        fallLeaf: {
          '0%': { transform: 'translate3d(0,-8vh,0) rotate(0deg)', opacity: '0' },
          '10%': { opacity: '0.9' },
          '100%': { transform: 'translate3d(7vw,108vh,0) rotate(300deg)', opacity: '0' },
        },
        fallSnow: {
          '0%': { transform: 'translate3d(0,-8vh,0)', opacity: '0' },
          '10%': { opacity: '0.9' },
          '100%': { transform: 'translate3d(-5vw,108vh,0)', opacity: '0.10' },
        },
        risePetal: {
          '0%': { transform: 'translate3d(0,105vh,0) rotate(0deg)', opacity: '0' },
          '15%': { opacity: '0.85' },
          '100%': { transform: 'translate3d(8vw,-8vh,0) rotate(240deg)', opacity: '0' },
        },
        popIn: {
          '0%': { transform: 'scale(0.85)', opacity: '0' },
          '70%': { transform: 'scale(1.04)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        drift: 'drift 12s ease-in-out infinite',
        sway: 'sway 5s ease-in-out infinite',
        floaty: 'floaty 4s ease-in-out infinite',
        steam: 'steam 3.2s ease-out infinite',
        twinkle: 'twinkle 2.8s ease-in-out infinite',
        'fall-leaf': 'fallLeaf 14s linear infinite',
        'fall-snow': 'fallSnow 16s linear infinite',
        'rise-petal': 'risePetal 15s linear infinite',
        'pop-in': 'popIn 0.35s ease-out both',
      },
    },
  },
  plugins: [],
};
