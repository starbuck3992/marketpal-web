<template>
  <TabSkeleton v-if="!hasLoaded && (status === 'idle' || status === 'pending')" />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <div
    v-else
    class="space-y-4 pt-4"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <ScrollPills>
        <ViewToggle v-model="period" :items="periodItems" />
        <template v-if="viewMode === 'chart'">
          <ViewToggle
            v-model="activeCategory"
            :items="categoryItems"
          />
          <ViewToggle
            v-model="range"
            :items="rangeItems"
          />
        </template>
      </ScrollPills>
      <ViewToggle
        v-model="viewMode"
        class="self-end sm:self-auto shrink-0"
      />
    </div>

    <div v-if="status === 'pending'" class="flex items-center justify-center py-16">
      <UIcon name="i-lucide-loader-2" class="size-5 animate-spin text-dimmed" />
    </div>
    <template v-else-if="data?.length">
      <template v-if="viewMode === 'chart'">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="m in filteredMetrics"
            :key="m.key"
            class="bg-elevated rounded-xl p-4"
          >
            <h3 class="text-sm font-medium text-muted mb-2">
              {{ m.label }}
            </h3>
            <DeferredChart
              :option="chartOptionsMap.get(m.key)!"
              height="180px"
            />
          </div>
        </div>
      </template>
      <template v-else>
        <FinancialTable
          :data="tableData"
          :columns="yearColumns"
          :period="period"
        />
      </template>
    </template>
    <EmptyState
      v-else
      icon="i-lucide-scale"
    />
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
  tableData,
  yearColumns,
} = useBalanceData(symbolRef, periodRef)
const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const { formatCompact, formatRatio } = useFormatters()
const { t } = useI18n()

const hasLoaded = useHasLoaded(status)

const viewMode = ref<'chart' | 'table'>('chart')
const { range, rangeItems, sliceCount } = useChartRange(periodRef)
const activeCategory = ref('assets')

const sliced = computed(() => chartData.value.slice(-sliceCount.value))

const categoryItems = [
  { label: t('stockDetail.categories.assetsEquity'), value: 'assets' },
  { label: t('stockDetail.categories.debt'), value: 'debt' },
  { label: t('stockDetail.categories.all'), value: 'all' },
]

type CategoryKey = 'all' | 'assets' | 'debt'
type MetricKey = keyof Omit<(typeof chartData)['value'][number], 'year'>

interface MetricConfig {
  key: MetricKey
  label: string
  color: string
  category: CategoryKey
  chartType?: 'bar' | 'line'
  format?: (v: number) => string
}

const metrics: MetricConfig[] = [
  { key: 'totalAssets', label: 'Total Assets', color: colors.primary, category: 'assets' },
  { key: 'shareholderEquity', label: 'Shareholder Equity', color: colors.secondary, category: 'assets' },
  { key: 'cashAndEquivalents', label: 'Cash & Equivalents', color: colors.tertiary, category: 'assets' },
  { key: 'totalLiabilities', label: 'Total Liabilities', color: colors.negative, category: 'debt' },
  { key: 'totalDebt', label: 'Total Debt', color: colors.neutral, category: 'debt' },
  { key: 'netDebt', label: 'Net Debt', color: colors.primaryLight, category: 'debt' },
  { key: 'debtToEquity', label: 'Debt/Equity', color: colors.neutral, category: 'debt', chartType: 'line', format: (v: number) => formatRatio(v) },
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
    const isRatio = m.key === 'debtToEquity'
    const isLine = m.chartType === 'line'
    map.set(m.key, {
      grid: { left: isRatio ? 40 : 50, right: 8, top: 8, bottom: 24 },
      tooltip: {
        trigger: 'axis',
        formatter: (params: unknown) => {
          const p = (Array.isArray(params) ? params[0] : params) as Record<string, unknown>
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
          formatter: (v: number) => isRatio ? formatRatio(v, 1) : formatCompact(v),
          fontSize: 10,
          color: axisColor.value,
        },
        splitLine: { lineStyle: { color: splitColor.value } },
      },
      series: [
        isLine
          ? {
              type: 'line' as const,
              data: items.map(d => d[m.key]),
              smooth: true,
              symbol: 'circle',
              symbolSize: 4,
              lineStyle: { color: m.color, width: 2 },
              itemStyle: { color: m.color },
              areaStyle: { color: m.color, opacity: 0.1 },
            }
          : {
              type: 'bar' as const,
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
