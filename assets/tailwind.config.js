/* ============================================================
   tailwind.config.js — Study Monitor "Editorial Instrument"
   Drop into a Tailwind v3 project. Pairs with assets/tokens.json.
   The semantic layer is what components use; primitives stay
   available for one-off needs but should not appear in components.
   ============================================================ */

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: ['./src/**/*.{js,ts,jsx,tsx,html}'],
  theme: {
    extend: {
      colors: {
        // ---- semantic (use these) ----
        paper: 'var(--paper)',
        surface: {
          DEFAULT: 'var(--surface)',
          2: 'var(--surface-2)',
          3: 'var(--surface-3)',
        },
        ink: {
          DEFAULT: 'var(--ink)',
          2: 'var(--ink-2)',
        },
        muted: 'var(--muted)',
        faint: 'var(--faint)',
        hair: {
          DEFAULT: 'var(--hair)',
          strong: 'var(--hair-strong)',
        },
        accent: {
          DEFAULT: 'var(--accent)',
          hover: 'var(--accent-hover)',
          ink: 'var(--accent-ink)',
          soft: 'var(--accent-soft)',
        },
        pos: { DEFAULT: 'var(--pos)', soft: 'var(--pos-soft)' },
        warn: { DEFAULT: 'var(--warn)', soft: 'var(--warn-soft)' },
        neg: { DEFAULT: 'var(--neg)', soft: 'var(--neg-soft)' },
        info: { DEFAULT: 'var(--info)', soft: 'var(--info-soft)' },

        // ---- primitives (avoid in components) ----
        neutral: {
          0: '#FFFFFF', 25: '#FBFAF7', 50: '#F6F4EF', 75: '#F1EEE7',
          100: '#E9E5DA', 150: '#E3DFD6', 200: '#D2CDC1', 300: '#B8B2A4',
          400: '#9A948A', 450: '#6B6A64', 500: '#7C7B75', 600: '#5C5D5F',
          700: '#4A4B4E', 800: '#2C2D2F', 850: '#212220', 900: '#171715', 950: '#0F0F0E',
        },
        ember: {
          50: '#FDF4EE', 100: '#FBEDE4', 200: '#F5D3BF', 300: '#E9A87F',
          400: '#DA7A45', 500: '#C2410C', 600: '#A3340A', 700: '#872A08', 800: '#6B2107',
        },
        sage: {
          50: '#EDF3ED', 100: '#E8EEE7', 200: '#CBDCC9', 300: '#A8C2A6',
          400: '#7FA98A', 500: '#4A6B52', 600: '#3B5742', 700: '#2E4433',
        },
      },

      fontFamily: {
        display: ["'Instrument Serif'", "'Iowan Old Style'", 'Georgia', 'serif'],
        ui: ["'Inter'", '-apple-system', 'BlinkMacSystemFont', "'Segoe UI'", 'sans-serif'],
        mono: ["'JetBrains Mono'", 'ui-monospace', "'SF Mono'", 'Menlo', 'monospace'],
      },

      fontSize: {
        hero: ['40px', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        h1: ['34px', { lineHeight: '1.05', letterSpacing: '-0.02em' }],
        h2: ['22px', { lineHeight: '1.25', letterSpacing: '-0.01em' }],
        h3: ['17px', { lineHeight: '1.25', letterSpacing: '-0.01em' }],
        lg: ['15px', { lineHeight: '1.5' }],
        body: ['13.5px', { lineHeight: '1.6' }],
        ui: ['12.5px', { lineHeight: '1.5' }],
        sm: ['11.5px', { lineHeight: '1.5' }],
        xs: ['10.5px', { lineHeight: '1.45' }],
        micro: ['9.5px', { lineHeight: '1.4', letterSpacing: '0.11em' }],
      },

      spacing: {
        1: '4px', 2: '8px', 3: '12px', 4: '16px', 5: '24px',
        6: '32px', 7: '48px', 8: '64px', 9: '96px',
        rail: '224px', 'rail-mini': '60px', topbar: '54px',
      },

      borderRadius: {
        xs: '4px', sm: '6px', md: '10px', lg: '14px', xl: '20px',
      },

      maxWidth: { measure: '1160px' },

      boxShadow: {
        1: 'var(--shadow-1)',
        2: 'var(--shadow-2)',
        3: 'var(--shadow-3)',
      },

      transitionTimingFunction: {
        standard: 'cubic-bezier(.2,.7,.3,1)',
        decelerate: 'cubic-bezier(.16,1,.3,1)',
      },
      transitionDuration: { fast: '120ms', base: '200ms', slow: '380ms' },

      keyframes: {
        riseIn: {
          from: { opacity: '0', transform: 'translateY(6px)' },
          to: { opacity: '1', transform: 'none' },
        },
        toastIn: {
          from: { opacity: '0', transform: 'translateY(10px) scale(.98)' },
          to: { opacity: '1', transform: 'none' },
        },
        pulse: {
          '0%, 100%': { opacity: '1', transform: 'scale(1)' },
          '50%': { opacity: '.45', transform: 'scale(.82)' },
        },
      },
      animation: {
        riseIn: 'riseIn 380ms cubic-bezier(.16,1,.3,1) both',
        toastIn: 'toastIn 380ms cubic-bezier(.16,1,.3,1) both',
        pulse: 'pulse 2s cubic-bezier(.2,.7,.3,1) infinite',
      },
    },
  },
  plugins: [],
};
