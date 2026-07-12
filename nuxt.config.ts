// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({

  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxt/eslint',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    'nuxt-echarts',
  ],

  ssr: true,

  devtools: { enabled: true },
  app: {
    baseURL: '/',
    head: {
      htmlAttrs: {
        lang: 'en',
      },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      title: 'MarketPal x Chytrá Opice – Průvodce světem investic',
      titleTemplate: '%s | MarketPal',
      meta: [
        {
          name: 'description',
          content: 'Tvůj průvodce světem investic. Analýza akcií, finanční data, konsenzus analytiků a insider trading – nejlepší nástroj pro aktivní investory.',
        },
        { name: 'author', content: 'MarketPal' },
        { name: 'theme-color', content: '#1B4AAE' },
        { name: 'robots', content: 'index, follow' },

        // Open Graph
        { property: 'og:type', content: 'website' },
        { property: 'og:locale', content: 'cs_CZ' },
        {
          property: 'og:title',
          content: 'MarketPal x Chytrá Opice – Průvodce světem investic',
        },
        {
          property: 'og:description',
          content: 'Tvůj průvodce světem investic. Analýza akcií, finanční data, konsenzus analytiků a insider trading – nejlepší nástroj pro aktivní investory.',
        },
        { property: 'og:site_name', content: 'MarketPal' },
        { property: 'og:image', content: 'https://marketpal.io/og-image.png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:url', content: 'https://marketpal.io' },

        // Twitter
        { name: 'twitter:card', content: 'summary_large_image' },
        {
          name: 'twitter:title',
          content: 'MarketPal x Chytrá Opice – Průvodce světem investic',
        },
        {
          name: 'twitter:description',
          content: 'Tvůj průvodce světem investic. Analýza akcií, finanční data, konsenzus analytiků a insider trading – nejlepší nástroj pro aktivní investory.',
        },
        { name: 'twitter:image', content: 'https://marketpal.io/og-image.png' },

        // Mobile / PWA
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'apple-mobile-web-app-title', content: 'MarketPal' },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico', sizes: 'any' },
        { rel: 'icon', type: 'image/png', sizes: '96x96', href: '/favicon-96x96.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
      script: [
        {
          // Consent signal is required for EEA visitors — without it Clarity runs
          // cookie-less and counts every page view as a separate session.
          innerHTML: `(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window, document, "clarity", "script", "qucb3p8vyx");window.clarity("consent");`,
        },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  colorMode: {
    preference: 'system',
    storageKey: 'marketpal-color-mode',
  },

  runtimeConfig: {
    basicAuthEnabled: '',
    basicAuthUser: '',
    basicAuthPass: '',
    public: {
      apiBase: '',
      discordClientId: '',
      discordRedirectUri: '',
      maintenanceMode: '',
    },
  },

  compatibilityDate: '2025-07-15',

  // @ts-expect-error nitro type not resolved in defineNuxtConfig
  nitro: {
    compressPublicAssets: true,
    minify: true,
    routeRules: {
      // Stock endpoints are JWT-only (decided: they stay private), so SSR could
      // only render content for logged-in users and an error shell for
      // crawlers — client-side like every other authed page.
      '/stocks/**': { ssr: false },
      // Legacy entrypoint now points at the personalized dashboard.
      '/home': { redirect: '/dashboard' },
      // Dashboard + portfolio are personalized and source/localStorage-driven,
      // so they render client-side only (no SSR → no hydration mismatch).
      '/dashboard': { ssr: false },
      '/dashboard/**': { ssr: false },
      '/portfolio': { ssr: false },
      // Investors pages are JWT-gated (data never renders server-side), so SSR
      // could only serve the idle/error shell — render client-side like the
      // dashboard to avoid the error-flash + hydration mismatch on refresh.
      '/investors': { ssr: false },
      '/investors/**': { ssr: false },
      // Alerts are per-user (JWT-only) — client-side like every other authed
      // page to avoid the idle/error-shell flash + hydration mismatch.
      '/alerts': { ssr: false },
    },
  },

  vite: {
    optimizeDeps: {
      include: [
        'echarts/core',
        'echarts/charts',
        'echarts/components',
        'echarts/renderers',
        'vue-echarts',
      ],
    },
  },

  echarts: {
    renderer: 'svg',
    charts: ['LineChart', 'ScatterChart', 'BarChart', 'SankeyChart', 'PieChart'],
    components: [
      'GridComponent',
      'TooltipComponent',
      'LegendComponent',
      'DatasetComponent',
      'MarkLineComponent',
      'MarkPointComponent',
      'DataZoomComponent',
      'ToolboxComponent',
    ],
  },

  eslint: {
    config: {
      stylistic: {
        semi: false,
        quotes: 'single',
        indent: 2,
        commaDangle: 'always-multiline',
        braceStyle: '1tbs',
      },
    },
  },

  fonts: {
    families: [
      { name: 'Inter', provider: 'bunny', weights: [400, 500, 600, 700], subsets: ['latin', 'latin-ext'] },
    ],
  },

  i18n: {
    // The app UI is English-only. `detectBrowserLanguage: false` ignores the
    // browser/`i18n_redirected` cookie so the locale is always `en` (the report
    // language is a separate, server-side user preference — see /auth/language).
    defaultLocale: 'en',
    detectBrowserLanguage: false,
    langDir: '../i18n/locales',
    locales: [
      { code: 'cs', language: 'cs-CZ', file: 'cs.json', name: 'Čeština' },
      { code: 'en', language: 'en-US', file: 'en.json', name: 'English' },
    ],
    strategy: 'no_prefix',
    vueI18n: './i18n.config.ts',
  },

  image: {
    quality: 85,
    format: ['webp'],
  },

  pinia: {
    storesDirs: ['./stores/**'],
  },
})
