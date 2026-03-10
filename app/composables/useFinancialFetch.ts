import type { FinancialPeriod } from '~/types/api-models'

interface HasPeriodAndYear {
  period: string
  fiscalYear: number
}

export function useFinancialFetch<T extends HasPeriodAndYear>(
  endpoint: string,
  symbol: Ref<string>,
  period: Ref<FinancialPeriod>
) {
  const config = useRuntimeConfig()
  const fetchLimit = computed(() => (period.value === 'quarter' ? 20 : 10))
  const key = computed(() => `${endpoint}-${symbol.value}-${period.value}`)

  const { data, error, status, refresh } = useLazyFetch<T[]>(
    () => `/stocks/${symbol.value}/${endpoint}?period=${period.value}&limit=${fetchLimit.value}`,
    {
      baseURL: config.public.apiBase,
      server: false,
      key: key.value,
      getCachedData: (k, nuxtApp) => nuxtApp.payload.data[k] ?? nuxtApp.static.data[k]
    }
  )

  const sorted = computed(() => [...(data.value ?? [])].reverse())

  function xLabel(s: HasPeriodAndYear) {
    if (period.value === 'quarter') return `${s.period} '${String(s.fiscalYear).slice(-2)}`
    return String(s.fiscalYear)
  }

  const yearColumns = computed(() => {
    const labels = sorted.value.map(s => xLabel(s))
    return [
      { accessorKey: 'metric', header: 'Metric' },
      ...labels.map(y => ({ accessorKey: y, header: y }))
    ]
  })

  return { data, error, status, refresh, sorted, xLabel, yearColumns }
}
