<template>
  <TabSkeleton v-if="!hasLoaded && (status === 'idle' || status === 'pending')" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <div v-else class="space-y-4 pt-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <ScrollPills>
        <ViewToggle v-model="period" :items="periodItems" />
        <ViewToggle v-if="viewMode === 'chart'" v-model="range" :items="rangeItems" />
      </ScrollPills>
      <ViewToggle v-model="viewMode" class="self-end sm:self-auto shrink-0" />
    </div>

    <div v-if="status === 'pending'" class="flex items-center justify-center py-16">
      <UIcon name="i-lucide-loader-2" class="size-5 animate-spin text-dimmed" />
    </div>
    <template v-else-if="data?.length">
      <template v-if="viewMode === 'chart'">
        <div class="bg-elevated rounded-xl p-4">
          <h3 class="text-sm font-medium text-muted mb-2">
            {{ $t('stockDetail.charts.marginTrends') }}
          </h3>
          <DeferredChart :option="chartOption" height="280px" />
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
    <EmptyState v-else icon="i-lucide-percent" />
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
const { data, error, status, refresh, chartData, tableData, yearColumns }
  = useMarginsData(symbolRef, periodRef)
const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const { formatPercent } = useFormatters()

const hasLoaded = useHasLoaded(status)

const viewMode = ref<'chart' | 'table'>('chart')
const { range, rangeItems, sliceCount } = useChartRange(periodRef)

const chartSliced = computed(() => chartData.value.slice(-sliceCount.value))

const marginSeries = [
  { key: 'gross' as const, growthKey: 'grossGrowth' as const, name: 'Gross Margin', color: colors.secondary },
  { key: 'operating' as const, growthKey: 'operatingGrowth' as const, name: 'Operating Margin', color: colors.primary },
  { key: 'net' as const, growthKey: 'netGrowth' as const, name: 'Net Margin', color: colors.tertiary },
]

const chartOption = computed<ECOption>(() => ({
  grid: { left: 50, right: 16, top: 32, bottom: 32 },
  legend: {
    top: 0,
    textStyle: { fontSize: 11, color: axisColor.value },
  },
  tooltip: {
    trigger: 'axis',
    formatter: (params: unknown) => {
      const items = Array.isArray(params)
        ? params as Record<string, unknown>[]
        : [params as Record<string, unknown>]
      const year = (items[0]?.axisValue as string) ?? ''
      const dataIndex = items[0]?.dataIndex as number | undefined
      const row = dataIndex != null ? chartSliced.value[dataIndex] : undefined
      const rows = items
        .map(p => {
          const series = marginSeries.find(s => s.name === p.seriesName)
          const growth = series && row ? row[series.growthKey] : null
          const growthHtml = growth != null
            ? ` <span style="color:${colors.growth}">(YoY: ${growth > 0 ? '+' : ''}${formatPercent(growth * 100, 1)})</span>`
            : ''
          return `<span style="display:inline-block;width:10px;height:10px;`
            + `border-radius:50%;background:${p.color};margin-right:6px"></span>`
            + `${p.seriesName}: <b>${formatPercent(p.value as number)}</b>${growthHtml}`
        })
        .join('<br/>')
      return `<div style="font-size:12px"><b>${year}</b><br/>${rows}</div>`
    },
  },
  xAxis: {
    type: 'category',
    data: chartSliced.value.map(d => d.year),
    axisLabel: { fontSize: 11, color: axisColor.value },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  yAxis: {
    type: 'value',
    axisLabel: { formatter: (v: number) => formatPercent(v), fontSize: 11, color: axisColor.value },
    splitLine: { lineStyle: { color: splitColor.value } },
  },
  series: marginSeries.map(s => ({
    name: s.name,
    type: 'line' as const,
    data: chartSliced.value.map(d => d[s.key]),
    smooth: true,
    symbol: 'circle',
    symbolSize: 4,
    lineStyle: { color: s.color, width: 2 },
    itemStyle: { color: s.color },
    areaStyle: { color: s.color, opacity: 0.1 },
  })),
  animation: true,
  animationDuration: 600,
}))
</script>
