import type { KeyMetricsTtm } from '~/types/api-models'

export function useKeyMetricsData(symbol: Ref<string>) {
  const { data, error, status, refresh } = useLazyAPI<KeyMetricsTtm>(
    () => `/stocks/${symbol.value}/key-metrics-ttm`,
    { server: false },
  )

  return { data, error, status, refresh }
}
