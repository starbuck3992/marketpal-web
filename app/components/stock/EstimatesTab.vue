<template>
  <TabSkeleton v-if="incomeStatus === 'idle' || incomeStatus === 'pending'" />
  <ErrorState
    v-else-if="incomeError"
    :retry="incomeRefresh"
  />
  <div
    v-else-if="estimatesEnabled && estimateChartData.length"
    class="space-y-4 pt-4"
  >
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
      <div
        v-for="m in estimateMetrics"
        :key="m.key"
        class="bg-elevated rounded-xl p-5"
      >
        <h3 class="text-sm font-medium text-muted mb-3">
          {{ m.label }}
        </h3>
        <DeferredChart
          :option="buildEstimateOption(m)"
          height="300px"
        />
      </div>
    </div>
  </div>
  <EmptyState
    v-else
    icon="i-lucide-trending-up"
  />
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types/index'

const props = defineProps<{ symbol: string, period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')

const {
  data: incomeData,
  error: incomeError,
  status: incomeStatus,
  refresh: incomeRefresh,
  chartData,
} = useIncomeData(symbolRef, periodRef)

const { colors, axisLabel: axisColor, splitLine: splitColor, tooltipMuted } = useChartTheme()
const { formatCompact, formatRatio } = useFormatters()
const { t } = useI18n()

const { futureEstimates, enabled: estimatesEnabled, sorted: estimateChartData } = useAnalystEstimates(symbolRef, periodRef)

type MetricKey = keyof Omit<(typeof chartData)['value'][number], 'year'>

interface EstimateMetricConfig {
  key: MetricKey
  label: string
  color: string
  field: string
  format?: (v: number) => string
}

const estimateMetrics: EstimateMetricConfig[] = [
  { key: 'revenue', label: 'Revenue', color: colors.primary, field: 'revenue' },
  { key: 'ebitda', label: 'EBITDA', color: colors.secondary, field: 'ebitda' },
  { key: 'netIncome', label: 'Net Income', color: colors.neutral, field: 'netIncome' },
  { key: 'epsDiluted', label: 'EPS (Diluted)', color: colors.primary, field: 'eps', format: (v: number) => formatRatio(v) },
]

function buildEstimateOption(m: EstimateMetricConfig): ECOption {
  const actuals = chartData.value.slice(-1)
  const lastActualYear = actuals.length ? parseInt(actuals[actuals.length - 1]!.year) : 0
  const estimates = futureEstimates(lastActualYear)
  const isSmallNumber = m.key === 'epsDiluted'

  const xLabels = [
    ...actuals.map(d => d.year),
    ...estimates.map(e => `${e.fiscalYear}E`),
  ]

  const actualLine = [
    ...actuals.map(d => d[m.key] as number),
    ...estimates.map(() => null),
  ]

  const avgLine: (number | null)[] = actuals.map(() => null)
  const highLine: (number | null)[] = actuals.map(() => null)
  const lowLine: (number | null)[] = actuals.map(() => null)

  if (actuals.length) {
    const lastVal = actuals[actuals.length - 1]![m.key] as number
    avgLine[actuals.length - 1] = lastVal
    highLine[actuals.length - 1] = lastVal
    lowLine[actuals.length - 1] = lastVal
  }

  for (const e of estimates) {
    const rec = e as unknown as Record<string, number>
    avgLine.push(rec[`${m.field}Avg`] ?? null)
    highLine.push(rec[`${m.field}High`] ?? null)
    lowLine.push(rec[`${m.field}Low`] ?? null)
  }

  return {
    grid: { left: isSmallNumber ? 45 : 60, right: 16, top: 32, bottom: 24 },
    legend: {
      show: estimates.length > 0,
      top: 0,
      right: 0,
      itemWidth: 16,
      itemHeight: 8,
      textStyle: { fontSize: 10, color: axisColor.value },
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: unknown) => {
        const list = Array.isArray(params) ? params as Record<string, unknown>[] : [params as Record<string, unknown>]
        const first = list[0]
        if (!first) return ''
        const label = (first.axisValue as string) ?? ''
        const isEst = String(label).endsWith('E')

        if (isEst) {
          const yearStr = String(label).replace('E', '')
          const est = estimates.find(e => String(e.fiscalYear) === yearStr)
          if (est) {
            const rec = est as unknown as Record<string, number>
            const avg = m.format ? m.format(rec[`${m.field}Avg`]!) : formatCompact(rec[`${m.field}Avg`]!)
            const high = m.format ? m.format(rec[`${m.field}High`]!) : formatCompact(rec[`${m.field}High`]!)
            const low = m.format ? m.format(rec[`${m.field}Low`]!) : formatCompact(rec[`${m.field}Low`]!)
            return `<div style="font-size:12px"><b>${label}</b> <span style="color:${tooltipMuted.value}">(${t('stockDetail.estimates.estimate')})</span><br/>${t('stockDetail.estimates.avg')}: <b>${avg}</b><br/>${t('stockDetail.estimates.high')}: ${high}<br/>${t('stockDetail.estimates.low')}: ${low}</div>`
          }
        }

        const v = first.value as number | null
        const val = v != null ? (m.format ? m.format(v) : formatCompact(v)) : '--'
        return `<div style="font-size:12px"><b>${label}</b><br/>${m.label}: <b>${val}</b></div>`
      },
    },
    xAxis: {
      type: 'category',
      data: xLabels,
      axisLabel: { fontSize: 11, color: axisColor.value },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLabel: {
        formatter: (v: number) => isSmallNumber ? formatRatio(v, 1) : formatCompact(v),
        fontSize: 11,
        color: axisColor.value,
      },
      splitLine: { lineStyle: { color: splitColor.value } },
    },
    series: [
      {
        type: 'line',
        name: m.label,
        data: actualLine,
        lineStyle: { color: m.color, width: 3 },
        itemStyle: { color: m.color },
        symbol: 'circle',
        symbolSize: 8,
        connectNulls: false,
        z: 4,
      },
      {
        type: 'line',
        name: t('stockDetail.estimates.avg'),
        data: avgLine,
        lineStyle: { color: m.color, width: 2.5, type: 'dashed' },
        itemStyle: { color: m.color },
        symbol: 'circle',
        symbolSize: 7,
        connectNulls: false,
        z: 3,
      },
      {
        type: 'line',
        name: t('stockDetail.estimates.high'),
        data: highLine,
        lineStyle: { color: colors.secondary, width: 2, type: 'dotted' },
        itemStyle: { color: colors.secondary },
        symbol: 'triangle',
        symbolSize: 7,
        connectNulls: false,
        z: 2,
      },
      {
        type: 'line',
        name: t('stockDetail.estimates.low'),
        data: lowLine,
        lineStyle: { color: colors.negative, width: 2, type: 'dotted' },
        itemStyle: { color: colors.negative },
        symbol: 'triangle',
        symbolSize: 7,
        symbolRotate: 180,
        connectNulls: false,
        z: 2,
      },
    ],
    animation: true,
    animationDuration: 400,
  }
}
</script>
