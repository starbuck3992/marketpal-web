import type { FinancialPeriod } from '~/types'

const QUARTERS_PER_YEAR = 4

export function rangeToSliceCount(range: string, period?: FinancialPeriod): number {
  if (range === 'Max') return Infinity
  const years = parseInt(range)
  if (!period || period === 'FY') return years
  return years * QUARTERS_PER_YEAR
}

export function useChartRange(period?: Ref<FinancialPeriod>) {
  const { finance } = useAppConfig()
  const range = ref<string>(finance.defaultChartRange)
  const rangeItems = finance.chartRanges.map((r: string) => ({ label: r, value: r }))

  const sliceCount = computed(() =>
    rangeToSliceCount(range.value, period?.value),
  )

  return { range, rangeItems, sliceCount }
}
