<template>
  <div v-if="hasData">
    <DeferredChart
      :option="option"
      height="300px"
    />
  </div>
  <EmptyState
    v-else
    :title="$t('investors.performance.empty.title')"
    :description="$t('investors.performance.empty.description')"
    icon="i-lucide-chart-no-axes-column"
  />
</template>

<script setup lang="ts">
import type { InvestorPerformance } from '~/types/api-models'

const props = defineProps<{
  performance: InvestorPerformance | null
}>()

const { t } = useI18n()
const { colors, axisLabel, splitLine } = useChartTheme()

const horizons = computed(() => {
  const p = props.performance
  return [
    { key: '1y', label: t('investors.performance.horizon.1y'), perf: p?.performance1Year ?? null, vsSpy: p?.perfVsSpy1Year ?? null },
    { key: '3y', label: t('investors.performance.horizon.3y'), perf: p?.performance3Year ?? null, vsSpy: p?.perfVsSpy3Year ?? null },
    { key: '5y', label: t('investors.performance.horizon.5y'), perf: p?.performance5Year ?? null, vsSpy: p?.perfVsSpy5Year ?? null },
    { key: 'inception', label: t('investors.performance.horizon.inception'), perf: p?.performanceSinceInception ?? null, vsSpy: p?.perfVsSpySinceInception ?? null },
  ]
})

const hasData = computed(() =>
  horizons.value.some(h => h.perf != null || h.vsSpy != null),
)

const signColor = (v: number | null, base: string) => {
  if (v == null) return base
  return v >= 0 ? colors.secondary : colors.negative
}

const option = computed<ECOption>(() => ({
  grid: { left: 8, right: 12, top: 36, bottom: 8, containLabel: true },
  legend: {
    top: 0,
    left: 'center',
    textStyle: { fontSize: 11, color: axisLabel.value },
    itemWidth: 14,
    itemHeight: 8,
  },
  tooltip: {
    trigger: 'axis',
    confine: true,
    axisPointer: { type: 'shadow' },
    valueFormatter: (v: unknown) => (v == null ? '--' : `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(1)}%`),
  },
  xAxis: {
    type: 'category',
    data: horizons.value.map(h => h.label),
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { fontSize: 11, color: axisLabel.value },
  },
  yAxis: {
    type: 'value',
    axisLabel: { fontSize: 10, color: axisLabel.value, formatter: (v: number) => `${v}%` },
    splitLine: { lineStyle: { color: splitLine.value } },
  },
  series: [
    {
      name: t('investors.performance.return'),
      type: 'bar',
      data: horizons.value.map(h => ({
        value: h.perf,
        itemStyle: { color: signColor(h.perf, colors.primary), borderRadius: [3, 3, 0, 0] },
      })),
    },
    {
      name: t('investors.performance.vsSpy'),
      type: 'bar',
      data: horizons.value.map(h => ({
        value: h.vsSpy,
        itemStyle: { color: signColor(h.vsSpy, colors.tertiary), borderRadius: [3, 3, 0, 0] },
      })),
    },
  ],
  animation: true,
  animationDuration: 400,
}))
</script>
