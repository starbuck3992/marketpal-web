<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <div
    v-else-if="data?.length"
    class="space-y-4 pt-4"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <ScrollPills v-if="viewMode === 'chart'">
        <ViewToggle
          v-model="activeCategory"
          :items="categoryItems"
        />
        <ViewToggle
          v-model="range"
          :items="rangeItems"
        />
      </ScrollPills>
      <div v-else />
      <ViewToggle
        v-model="viewMode"
        class="self-end sm:self-auto shrink-0"
      />
    </div>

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
            :option="buildOption(m)"
            height="180px"
          />
        </div>
      </div>
    </template>
    <template v-else>
      <FinancialTable
        :data="tableData"
        :columns="yearColumns"
      />
    </template>
  </div>
  <EmptyState
    v-else
    icon="i-lucide-scale"
  />
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types'

const props = defineProps<{ symbol: string, period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')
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
const { finance } = useAppConfig()
const { formatCompact, formatRatio } = useFormatters()
const { t } = useI18n()

const viewMode = ref<'chart' | 'table'>('chart')
const range = ref<string>(finance.defaultChartRange)
const activeCategory = ref('assets')

const sliced = computed(() => chartData.value.slice(-parseInt(range.value)))

const categoryItems = [
  { label: t('stockDetail.categories.assetsEquity'), value: 'assets' },
  { label: t('stockDetail.categories.debt'), value: 'debt' },
  { label: t('stockDetail.categories.all'), value: 'all' },
]

const rangeItems = finance.chartRanges.map((r: string) => ({ label: r, value: r }))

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

function buildOption(m: MetricConfig): ECOption {
  const items = sliced.value
  const isRatio = m.key === 'debtToEquity'
  const isLine = m.chartType === 'line'
  return {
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
  }
}
</script>
