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
      icon="i-lucide-banknote"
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
const { data, error, status, refresh, chartData, tableData, yearColumns } = useCashFlowData(
  symbolRef,
  periodRef,
)
const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const { formatCompact, formatPercent } = useFormatters()
const { t } = useI18n()

const hasLoaded = useHasLoaded(status)

const viewMode = ref<'chart' | 'table'>('chart')
const { range, rangeItems, sliceCount } = useChartRange(periodRef)
const activeCategory = ref('cashFlows')

const sliced = computed(() => chartData.value.slice(-sliceCount.value))

const categoryItems = [
  { label: t('stockDetail.categories.cashFlows'), value: 'cashFlows' },
  { label: t('stockDetail.categories.capital'), value: 'capital' },
  { label: t('stockDetail.categories.returns'), value: 'returns' },
  { label: t('stockDetail.categories.all'), value: 'all' },
]

type CategoryKey = 'all' | 'cashFlows' | 'capital' | 'returns'
type ChartRow = (typeof chartData)['value'][number]
type MetricKey = Exclude<keyof ChartRow, 'year' | `${string}Growth`>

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

const chartOptionsMap = computed(() => {
  const items = sliced.value
  const map = new Map<string, ECOption>()
  for (const m of metrics) {
    const values = items.map(d => d[m.key])
    const growthKey = `${m.key}Growth` as keyof ChartRow
    const growthValues = items.map(d => {
      const v = d[growthKey] as number | null | undefined
      return v != null ? Number((v * 100).toFixed(1)) : null
    })
    const hasGrowthData = growthValues.some(v => v != null)

    const series: ECOption['series'] = hasGrowthData
      ? [
          {
            type: 'bar',
            data: values,
            itemStyle: { color: m.color, borderRadius: [3, 3, 0, 0] },
            barWidth: '60%',
            yAxisIndex: 0,
          },
          {
            type: 'line',
            data: growthValues,
            yAxisIndex: 1,
            symbol: 'circle',
            symbolSize: 4,
            lineStyle: { color: colors.growth, width: 2 },
            itemStyle: { color: colors.growth },
            z: 10,
          },
        ]
      : [
          {
            type: 'bar',
            data: values,
            itemStyle: { color: m.color, borderRadius: [3, 3, 0, 0] },
            barWidth: '60%',
          },
        ]

    const yAxis: ECOption['yAxis'] = hasGrowthData
      ? [
          {
            type: 'value',
            axisLabel: {
              formatter: (v: number) => formatCompact(v),
              fontSize: 10,
              color: axisColor.value,
            },
            splitLine: { lineStyle: { color: splitColor.value } },
          },
          {
            type: 'value',
            position: 'right',
            axisLabel: {
              formatter: (v: number) => `${v > 0 ? '+' : ''}${formatPercent(v, 0)}`,
              fontSize: 10,
              color: colors.growth,
            },
            splitLine: { show: false },
            axisLine: { show: true, lineStyle: { color: colors.growth } },
          },
        ]
      : {
          type: 'value',
          axisLabel: {
            formatter: (v: number) => formatCompact(v),
            fontSize: 10,
            color: axisColor.value,
          },
          splitLine: { lineStyle: { color: splitColor.value } },
        }

    map.set(m.key, {
      grid: { left: 50, right: hasGrowthData ? 55 : 8, top: 8, bottom: 24 },
      tooltip: {
        trigger: 'axis',
        formatter: (params: unknown) => {
          const itemsArr = Array.isArray(params) ? params : [params]
          const p0 = itemsArr[0] as Record<string, unknown>
          if (!p0) return ''
          const val = p0.value != null ? formatCompact(p0.value as number) : '--'
          let html = `<div style="font-size:12px"><b>${p0.axisValue}</b><br/>${m.label}: <b>${val}</b>`
          if (itemsArr.length > 1) {
            const p1 = itemsArr[1] as Record<string, unknown>
            if (p1.value != null) {
              const g = p1.value as number
              html += `<br/><span style="color:${colors.growth}">YoY: <b>${g > 0 ? '+' : ''}${formatPercent(g, 1)}</b></span>`
            }
          }
          html += '</div>'
          return html
        },
      },
      xAxis: {
        type: 'category',
        data: items.map(d => d.year),
        axisLabel: { fontSize: 10, color: axisColor.value },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      yAxis,
      series,
      animation: true,
      animationDuration: 400,
    })
  }
  return map
})
</script>
