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
    icon="i-lucide-banknote"
  />
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types'

const props = defineProps<{ symbol: string, period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')
const { data, error, status, refresh, chartData, tableData, yearColumns } = useCashFlowData(
  symbolRef,
  periodRef,
)
const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const { finance } = useAppConfig()
const { formatCompact } = useFormatters()
const { t } = useI18n()

const viewMode = ref<'chart' | 'table'>('chart')
const range = ref<string>(finance.defaultChartRange)
const activeCategory = ref('cashFlows')

const sliced = computed(() => chartData.value.slice(-parseInt(range.value)))

const categoryItems = [
  { label: t('stockDetail.categories.cashFlows'), value: 'cashFlows' },
  { label: t('stockDetail.categories.capital'), value: 'capital' },
  { label: t('stockDetail.categories.returns'), value: 'returns' },
  { label: t('stockDetail.categories.all'), value: 'all' },
]

const rangeItems = finance.chartRanges.map((r: string) => ({ label: r, value: r }))

type CategoryKey = 'all' | 'cashFlows' | 'capital' | 'returns'
type MetricKey = keyof Omit<(typeof chartData)['value'][number], 'year'>

interface MetricConfig {
  key: MetricKey
  label: string
  color: string
  category: CategoryKey
}

const metrics: MetricConfig[] = [
  { key: 'operatingCF', label: 'Operating Cash Flow', color: colors.secondary, category: 'cashFlows' },
  { key: 'investingCF', label: 'Investing Cash Flow', color: colors.neutral, category: 'cashFlows' },
  { key: 'financingCF', label: 'Financing Cash Flow', color: colors.negative, category: 'cashFlows' },
  { key: 'freeCashFlow', label: 'Free Cash Flow', color: colors.primary, category: 'capital' },
  { key: 'capex', label: 'Capital Expenditures', color: colors.tertiary, category: 'capital' },
  { key: 'dividendsPaid', label: 'Dividends Paid', color: colors.secondary, category: 'returns' },
  { key: 'shareBuybacks', label: 'Share Buybacks', color: colors.primaryLight, category: 'returns' },
]

const filteredMetrics = computed(() =>
  activeCategory.value === 'all'
    ? metrics
    : metrics.filter(m => m.category === activeCategory.value),
)

function buildOption(m: MetricConfig): ECOption {
  const items = sliced.value
  return {
    grid: { left: 50, right: 8, top: 8, bottom: 24 },
    tooltip: {
      trigger: 'axis',
      formatter: (params: unknown) => {
        const p = (Array.isArray(params) ? params[0] : params) as Record<string, unknown>
        return `<div style="font-size:12px"><b>${p.axisValue}</b><br/>${m.label}: <b>${formatCompact(p.value as number)}</b></div>`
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
        formatter: (v: number) => formatCompact(v),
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
  }
}
</script>
