declare module '#app' {
  interface NuxtApp {
    $api: typeof $fetch
  }
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()
  const tokenLimit = useTokenLimit()

  const api = $fetch.create({
    baseURL: config.public.apiBase,
    credentials: 'include',
    onRequest({ options }) {
      if (import.meta.server) {
        const reqHeaders = useRequestHeaders(['cookie'])
        if (reqHeaders.cookie) {
          const h = new Headers(options.headers as HeadersInit | undefined)
          h.set('cookie', reqHeaders.cookie)
          options.headers = h
        }
      }
    },
    onResponseError({ response }) {
      if (import.meta.client) {
        if (response.status === 401) {
          const auth = useAuthStore()
          if (auth.isAuthenticated) {
            auth.user = null
            auth.isInitialized = true
            navigateTo('/', { replace: true })
          }
        }

        if (response.status === 429) {
          tokenLimit.trigger()
        }
      }
    },
  })

  return {
    provide: { api },
  }
})
