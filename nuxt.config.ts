// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',

  devtools: { enabled: true },

  ssr: true,

  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxt/eslint',
    '@pinia/nuxt',
    '@nuxtjs/i18n',
    'nuxt-charts',
    'nuxt-clarity-analytics',
  ],

  i18n: {
    defaultLocale: 'cs',
    langDir: '../i18n/locales',
    locales: [
      { code: 'cs', language: 'cs-CZ', file: 'cs.json', name: 'Čeština' },
    ],
    strategy: 'no_prefix',
  },

  css: ['~/assets/css/main.css'],

  pinia: {
    storesDirs: ['./stores/**'],
  },

  colorMode: {
    preference: 'system',
    storageKey: 'marketpal-color-mode',
  },

  runtimeConfig: {
    public: {
      apiBase: 'https://api.marketpal.io'
    }
  },

  app: {
    baseURL: '/',
    head: {
      htmlAttrs: {
        lang: 'cs',
      },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      title: 'MarketPal - AI-Powered Portfolio Intelligence',
      titleTemplate: '%s | MarketPal',
      meta: [
        {
          name: 'description',
          content: 'A Market Feed That Knows Your Portfolio.',
        },
        { name: 'author', content: 'MarketPal' },
        { name: 'theme-color', content: '#1B4AAE' },

        // Open Graph
        { property: 'og:type', content: 'website' },
        {
          property: 'og:title',
          content: 'MarketPal - AI-Powered Portfolio Intelligence',
        },
        {
          property: 'og:description',
          content: 'A Market Feed That Knows Your Portfolio.',
        },
        { property: 'og:site_name', content: 'MarketPal' },

        // Twitter
        { name: 'twitter:card', content: 'summary_large_image' },
        {
          name: 'twitter:title',
          content: 'MarketPal - AI-Powered Portfolio Intelligence',
        },
        {
          name: 'twitter:description',
          content: 'A Market Feed That Knows Your Portfolio.',
        },

        // Mobile
        { name: 'mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-status-bar-style', content: 'default' },
        { name: 'apple-mobile-web-app-title', content: 'MarketPal' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/favicon-32x32.png' },
        { rel: 'icon', type: 'image/png', sizes: '16x16', href: '/favicon-16x16.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
    },
  },

  routeRules: {
    '/': { prerender: true },
    '/stocks/**': { ssr: true },
  },

  nitro: {
    compressPublicAssets: true,
    minify: true,
  },

  image: {
    quality: 85,
    format: ['webp'],
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs',
      },
    },
  },
})
