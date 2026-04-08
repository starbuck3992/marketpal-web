<template>
  <TabSkeleton v-if="!hasLoaded && (status === 'idle' || status === 'pending')" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <div v-else class="space-y-4 pt-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <ScrollPills>
        <ViewToggle v-model="period" :items="periodItems" />
        <template v-if="viewMode === 'chart'">
          <ViewToggle v-model="activeCategory" :items="categoryItems" />
          <ViewToggle v-model="range" :items="rangeItems" />
        </template>
      </ScrollPills>
      <ViewToggle v-model="viewMode" class="self-end sm:self-auto shrink-0" />
    </div>

    <div v-if="status === 'pending'" class="flex items-center justify-center py-16">
      <UIcon name="i-lucide-loader-2" class="size-5 animate-spin text-dimmed" />
    </div>
    <template v-else-if="data?.length">
      <template v-if="viewMode === 'chart'">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div v-for="m in filteredMetrics" :key="m.key" class="bg-elevated rounded-xl p-4">
            <h3 class="text-sm font-medium text-muted mb-2">
              {{ m.label }}
            </h3>
            <DeferredChart :option="chartOptionsMap.get(m.key)!" height="220px" />
          </div>
        </div>
      </template>
      <template v-else>
        <FinancialTable
          :data="financialsTableData"
          :columns="yearColumns"
          :period="period"
        />
      </template>
    </template>
    <EmptyState v-else icon="i-lucide-bar-chart-3" />
  </div>
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types'

const props = defineProps<{ symbol: string }>()
const { finance } = useAppConfig()
const period = ref<FinancialPeriod>(finance.defaultPeriod)
const periodItems = usePeriodItems()

const symbolRef = toRef(props, 'symbol')
const periodRef = period
const {
  data,
  error,
  status,
  refresh,
  chartData,
  financialsTableData,
  yearColumns,
} = useIncomeData(symbolRef, periodRef)
const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const { formatCompact, formatRatio } = useFormatters()
const { t } = useI18n()

const hasLoaded = useHasLoaded(status)

const viewMode = ref<'chart' | 'table'>('chart')
const { range, rangeItems, sliceCount } = useChartRange(periodRef)
const activeCategory = ref('revenueProfit')

const sliced = computed(() => chartData.value.slice(-sliceCount.value))

const categoryItems = [
  { label: t('stockDetail.categories.revenueProfit'), value: 'revenueProfit' },
  { label: t('stockDetail.categories.earnings'), value: 'earnings' },
  { label: t('stockDetail.categories.expenses'), value: 'expenses' },
  { label: t('stockDetail.categories.all'), value: 'all' },
]

type CategoryKey = 'all' | 'revenueProfit' | 'earnings' | 'expenses'
type MetricKey = keyof Omit<(typeof chartData)['value'][number], 'year' | 'fiscalYear' | 'period'>

interface MetricConfig {
  key: MetricKey
  label: string
  color: string
  category: CategoryKey
  format?: (v: number) => string
}

const metrics: MetricConfig[] = [
  { key: 'revenue', label: 'Revenue', color: colors.primary, category: 'revenueProfit' },
  { key: 'grossProfit', label: 'Gross Profit', color: colors.secondary, category: 'revenueProfit' },
  { key: 'operatingIncome', label: 'Operating Income', color: colors.tertiary, category: 'revenueProfit' },
  { key: 'netIncome', label: 'Net Income', color: colors.neutral, category: 'revenueProfit' },
  { key: 'epsDiluted', label: 'EPS (Diluted)', color: colors.primary, category: 'earnings', format: (v: number) => formatRatio(v) },
  { key: 'ebitda', label: 'EBITDA', color: colors.secondary, category: 'earnings' },
  { key: 'sharesOutstanding', label: 'Shares Outstanding', color: colors.tertiary, category: 'earnings' },
  { key: 'costOfRevenue', label: 'Cost of Revenue', color: colors.negative, category: 'expenses' },
  { key: 'operatingExpenses', label: 'Operating Expenses', color: colors.neutral, category: 'expenses' },
  { key: 'rdExpense', label: 'R&D Expense', color: colors.primaryLight, category: 'expenses' },
]

const filteredMetrics = computed(() =>
  activeCategory.value === 'all'
    ? metrics
    : metrics.filter(m => m.category === activeCategory.value),
)

const chartOptionsMap = computed(() => {
  const items = sliced.value
  const map = new Map<string, ECOption>()
  for (const m of metrics) {
    const isSmallNumber = m.key === 'epsDiluted'
    map.set(m.key, {
      grid: { left: isSmallNumber ? 40 : 50, right: 8, top: 8, bottom: 24 },
      tooltip: {
        trigger: 'axis',
        formatter: (params: unknown) => {
          const p = (Array.isArray(params) ? params[0] : params) as Record<string, unknown>
          if (!p) return ''
          const val = m.format ? m.format(p.value as number) : formatCompact(p.value as number)
          return `<div style="font-size:12px"><b>${p.axisValue}</b><br/>${m.label}: <b>${val}</b></div>`
        },
      },
      xAxis: {
        type: 'category',
        data: items.map(d => d.year),
        axisLabel: { fontSize: 10, color: axisColor.value },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: (v: number) => isSmallNumber ? formatRatio(v, 1) : formatCompact(v),
          fontSize: 10,
          color: axisColor.value,
        },
        splitLine: { lineStyle: { color: splitColor.value } },
      },
      series: [
        {
          type: 'bar',
          data: items.map(d => d[m.key]),
          itemStyle: { color: m.color, borderRadius: [3, 3, 0, 0] },
          barWidth: '60%',
        },
      ],
      animation: true,
      animationDuration: 400,
    })
  }
  return map
})
</script>
