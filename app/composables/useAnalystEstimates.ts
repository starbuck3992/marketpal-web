import type { AnalystEstimate } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

export function useAnalystEstimates(
  symbol: Ref<string>,
  period: Ref<FinancialPeriod>,
) {
  const enabled = computed(() => period.value !== 'quarter')

  const { data, error, status, refresh } = useLazyAPI<AnalystEstimate[]>(
    () => `/stocks/${symbol.value}/analyst-estimates?period=FY&limit=15`,
    {
      server: false,
    },
  )

  const sorted = computed(() =>
    [...(data.value ?? [])].sort((a, b) => a.fiscalYear - b.fiscalYear),
  )

  function futureEstimates(lastActualYear: number) {
    return sorted.value.filter(e => e.fiscalYear > lastActualYear)
  }

  function historicalEstimates(lastActualYear: number) {
    return sorted.value.filter(e => e.fiscalYear <= lastActualYear)
  }

  return { data, sorted, error, status, refresh, enabled, futureEstimates, historicalEstimates }
}
