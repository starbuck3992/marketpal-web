import type { KeyMetrics, Ratios } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useKeyMetricsData(symbol: Ref<string>, period: Ref<FinancialPeriod>) {
  const fetchLimit = computed(() => (period.value === 'quarter' ? 40 : 10))

  const { data: metricsRaw, error: metricsError, status: metricsStatus, refresh: refreshMetrics } = useLazyAPI<KeyMetrics[]>(
    () => `/stocks/${symbol.value}/key-metrics?period=${period.value}&limit=${fetchLimit.value}`,
    { server: false },
  )
  const { data: ratiosRaw, error: ratiosError, status: ratiosStatus, refresh: refreshRatios } = useLazyAPI<Ratios[]>(
    () => `/stocks/${symbol.value}/ratios?period=${period.value}&limit=${fetchLimit.value}`,
    { server: false },
  )

  const status = computed(() => {
    if (metricsStatus.value === 'error' || ratiosStatus.value === 'error') return 'error' as const
    if (metricsStatus.value === 'pending' || ratiosStatus.value === 'pending') return 'pending' as const
    if (metricsStatus.value === 'idle' || ratiosStatus.value === 'idle') return 'idle' as const
    return 'success' as const
  })

  const error = computed(() => metricsError.value || ratiosError.value)
  const data = computed(() => metricsRaw.value || ratiosRaw.value)

  function refresh() {
    refreshMetrics()
    refreshRatios()
  }

  const sortedMetrics = computed(() => [...(metricsRaw.value ?? [])].reverse())
  const sortedRatios = computed(() => [...(ratiosRaw.value ?? [])].reverse())

  function xLabel(item: { period: string, fiscalYear: number }) {
    if (period.value === 'quarter')
      return `${item.period} '${String(item.fiscalYear).slice(-2)}`
    return String(item.fiscalYear)
  }

  return {
    data,
    error,
    status,
    refresh,
    sortedMetrics,
    sortedRatios,
    xLabel,
  }
}
