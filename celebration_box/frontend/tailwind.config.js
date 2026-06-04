/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        burgundy: {
          light: '#722F37',
          DEFAULT: '#4A1525',
          dark: '#2A0812',
          accent: '#5C1D2E',
        },
        gold: {
          light: '#F4E0A5',
          DEFAULT: '#D4AF37',
          dark: '#AA8822',
          rose: '#B76E79',
          champagne: '#E8D8C8',
        },
        cream: {
          light: '#FDFBF7',
          DEFAULT: '#FCF9F2',
          dark: '#F5EFEB',
          warm: '#EFEAE4',
        },
        charcoal: {
          light: '#2E2E2E',
          DEFAULT: '#1A1A1A',
          dark: '#121212',
        }
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Playfair Display', 'Georgia', 'serif'],
        sans: ['Outfit', 'Inter', 'sans-serif'],
      },
      backgroundImage: {
        'gold-gradient': 'linear-gradient(135deg, #E8D8C8 0%, #B76E79 50%, #D4AF37 100%)',
        'luxury-gradient': 'linear-gradient(135deg, #4A1525 0%, #2A0812 100%)',
        'cream-gradient': 'linear-gradient(180deg, #FDFBF7 0%, #FCF9F2 100%)',
      },
      boxShadow: {
        'luxury': '0 10px 30px -10px rgba(74, 21, 37, 0.15)',
        'luxury-lg': '0 20px 40px -15px rgba(74, 21, 37, 0.25)',
        'gold-glow': '0 0 15px rgba(212, 175, 55, 0.4)',
      }
    },
  },
  plugins: [],
}
