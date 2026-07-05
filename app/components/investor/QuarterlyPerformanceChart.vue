<template>
  <DeferredChart
    :option="option"
    height="300px"
  />
</template>

<script setup lang="ts">
import type { QuarterlyPerformancePoint } from '~/types/api-models'

const props = withDefaults(defineProps<{
  points: QuarterlyPerformancePoint[]
  // Legend label for the investor bars.
  seriesLabel?: string
}>(), { seriesLabel: '' })

const { t } = useI18n()
const { colors, axisLabel, splitLine } = useChartTheme()

const seriesName = computed(() => props.seriesLabel || t('investors.series.investor'))

// Green when the investor beat the S&P that quarter, red when he lagged it —
// the beat/miss story at a glance.
const barColor = (p: QuarterlyPerformancePoint) =>
  p.returnPct >= p.spyReturnPct ? colors.secondary : colors.negative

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
    valueFormatter: (v: unknown) =>
      v == null ? '--' : `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(1)}%`,
  },
  xAxis: {
    type: 'category',
    data: props.points.map(p => p.label),
    axisLine: { show: false },
    axisTick: { show: false },
    axisLabel: { fontSize: 10, color: axisLabel.value },
  },
  yAxis: {
    type: 'value',
    axisLabel: { fontSize: 10, color: axisLabel.value, formatter: (v: number) => `${v}%` },
    splitLine: { lineStyle: { color: splitLine.value } },
  },
  series: [
    {
      name: seriesName.value,
      type: 'bar',
      barMaxWidth: 18,
      data: props.points.map(p => ({
        value: p.returnPct,
        itemStyle: { color: barColor(p), borderRadius: [3, 3, 0, 0] },
      })),
    },
    {
      name: t('investors.series.spy'),
      type: 'line',
      data: props.points.map(p => p.spyReturnPct),
      smooth: false,
      symbol: 'circle',
      symbolSize: 5,
      lineStyle: { color: colors.neutral, width: 2, type: 'dashed' },
      itemStyle: { color: colors.neutral },
    },
  ],
  animation: true,
  animationDuration: 400,
}))
</script>
