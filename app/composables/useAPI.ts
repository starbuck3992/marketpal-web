export function useAPI<T>(
  url: string | (() => string),
  opts: Record<string, unknown> = {},
) {
  const { $api } = useNuxtApp()

  return useFetch<T>(url, {
    $fetch: $api as typeof $fetch,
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
    ...opts,
  } as Record<string, unknown>)
}
