import type { AnalystEstimate } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

const PERIOD_ORDER: Record<string, number> = { Q1: 1, Q2: 2, Q3: 3, Q4: 4, FY: 5 }

export function estimateKey(e: { fiscalYear: number, period: string }) {
  return `${e.fiscalYear}-${e.period}`
}

export function useAnalystEstimates(
  symbol: Ref<string>,
  period: Ref<FinancialPeriod>,
) {
  const { data, error, status, refresh } = useLazyAPI<AnalystEstimate[]>(
    () => `/stocks/${symbol.value}/analyst-estimates?period=${period.value}&fiscalYearFrom=${new Date().getFullYear() - 5}`,
    { server: false },
  )

  const sorted = computed(() =>
    [...(data.value ?? [])].sort((a, b) => {
      if (a.fiscalYear !== b.fiscalYear) return a.fiscalYear - b.fiscalYear
      return (PERIOD_ORDER[a.period] ?? 0) - (PERIOD_ORDER[b.period] ?? 0)
    }),
  )

  return { data, sorted, error, status, refresh }
}
