<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <div v-else-if="data?.length" class="space-y-4 pt-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <ScrollPills v-if="viewMode === 'chart'">
        <ViewToggle v-model="range" :items="rangeItems" />
      </ScrollPills>
      <div v-else />
      <ViewToggle v-model="viewMode" class="self-end sm:self-auto shrink-0" />
    </div>

    <template v-if="viewMode === 'chart'">
      <div class="bg-elevated rounded-xl p-4">
        <h3 class="text-sm font-medium text-muted mb-2">
          {{ $t('stockDetail.charts.marginTrends') }}
        </h3>
        <DeferredChart :option="chartOption" height="280px" />
      </div>
    </template>
    <template v-else>
      <FinancialTable :data="marginsTableData" :columns="yearColumns" />
    </template>
  </div>
  <EmptyState v-else icon="i-lucide-percent" />
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types'

const props = defineProps<{ symbol: string, period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')
const { data, error, status, refresh, marginChartData, marginsTableData, yearColumns }
  = useIncomeData(symbolRef, periodRef)
const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const { finance } = useAppConfig()
const { formatPercent } = useFormatters()

const viewMode = ref<'chart' | 'table'>('chart')
const range = ref<string>(finance.defaultChartRange)

const rangeItems = finance.chartRanges.map((r: string) => ({ label: r, value: r }))

const chartSliced = computed(() => marginChartData.value.slice(-parseInt(range.value)))

const marginSeries = [
  { key: 'gross' as const, name: 'Gross Margin', color: colors.secondary },
  { key: 'operating' as const, name: 'Operating Margin', color: colors.primary },
  { key: 'net' as const, name: 'Net Margin', color: colors.tertiary },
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
      const items = Array.isArray(params) ? params as Record<string, unknown>[] : [params as Record<string, unknown>]
      const year = (items[0]?.axisValue as string) ?? ''
      const rows = items
        .map(p => `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${p.color};margin-right:6px"></span>${p.seriesName}: <b>${formatPercent(p.value as number)}</b>`)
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
