import type { Config } from 'tailwindcss'

export default {
  theme: {
    extend: {
      screens: {
        'xs': '480px',
        '2k': '2560px',
      },
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem',
      },
    },
  },
} satisfies Config
