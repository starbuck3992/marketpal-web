import type { AnalystEstimate } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useAnalystEstimates(
  symbol: Ref<string>,
  period: Ref<FinancialPeriod>,
) {
  const enabled = computed(() => period.value !== 'quarter')

  const { data, error, status, refresh } = useLazyAPI<AnalystEstimate[]>(
    () => `/stocks/${symbol.value}/analyst-estimates?period=${period.value}&limit=5`,
    {
      server: false,
      immediate: enabled.value,
    },
  )

  const sorted = computed(() =>
    (data.value ?? []).toSorted((a, b) => a.fiscalYear - b.fiscalYear),
  )

  function futureEstimates(lastActualYear: number) {
    return sorted.value.filter(e => e.fiscalYear > lastActualYear)
  }

  return { data, sorted, error, status, refresh, enabled, futureEstimates }
}
