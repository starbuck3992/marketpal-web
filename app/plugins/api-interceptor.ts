declare module '#app' {
  interface NuxtApp {
    $api: typeof $fetch
  }
}

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig()

  const api = $fetch.create({
    baseURL: config.public.apiBase,
    credentials: 'include',
    onResponseError({ response }) {
      if (response.status === 401) {
        const auth = useAuthStore()
        if (auth.isAuthenticated) {
          auth.user = null
          auth.isInitialized = true
          navigateTo('/', { replace: true })
        }
      }
    },
  })

  return {
    provide: { api },
  }
})
