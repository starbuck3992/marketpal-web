import type { KeyMetricsTtm } from '~/types/api-models'

export function useKeyMetricsData(symbol: Ref<string>) {
  const config = useRuntimeConfig()
  const key = computed(() => `key-metrics-ttm-${symbol.value}`)

  const { data, error, status, refresh } = useLazyFetch<KeyMetricsTtm>(
    () => `/stocks/${symbol.value}/key-metrics-ttm`,
    {
      baseURL: config.public.apiBase,
      server: false,
      key: key.value,
      getCachedData: (k, nuxtApp) => nuxtApp.payload.data[k] ?? nuxtApp.static.data[k],
    },
  )

  return { data, error, status, refresh }
}
