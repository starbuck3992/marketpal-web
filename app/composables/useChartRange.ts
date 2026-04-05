import type { FinancialPeriod } from '~/types'

export function useChartRange(period?: Ref<FinancialPeriod>) {
  const { finance } = useAppConfig()
  const range = ref<string>(finance.defaultChartRange)
  const rangeItems = finance.chartRanges.map((r: string) => ({ label: r, value: r }))

  const QUARTERS_PER_YEAR = 4

  const sliceCount = computed(() => {
    if (range.value === 'Max') return Infinity
    const years = parseInt(range.value)
    if (!period || period.value === 'FY') return years
    return years * QUARTERS_PER_YEAR
  })

  return { range, rangeItems, sliceCount }
}
