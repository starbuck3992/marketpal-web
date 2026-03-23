import type { NuxtApp } from 'nuxt/app'

export function useAPI<T>(
  url: string | (() => string),
  opts: Record<string, unknown> = {},
) {
  const { $api } = useNuxtApp()

  return useFetch<T>(url, {
    $fetch: $api as typeof $fetch,
    getCachedData: (key: string, nuxtApp: NuxtApp) => nuxtApp.payload.data[key] as T,
    ...opts,
  } as Record<string, unknown>)
}

export function useLazyAPI<T>(
  url: string | (() => string),
  opts: Record<string, unknown> = {},
) {
  const { $api } = useNuxtApp()

  return useLazyFetch<T>(url, {
    $fetch: $api as typeof $fetch,
    getCachedData: (key: string, nuxtApp: NuxtApp) => nuxtApp.payload.data[key] as T,
    ...opts,
  } as Record<string, unknown>)
}
