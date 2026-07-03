<template>
  <DeferredChart
    :option="option"
    height="300px"
  />
</template>

<script setup lang="ts">
import type { PerformanceSeriesPoint } from '~/types/api-models'

const props = withDefaults(defineProps<{
  points: PerformanceSeriesPoint[]
  // Legend label for the non-SPY line ("Warren Buffett" / "Our investors").
  seriesLabel?: string
}>(), { seriesLabel: '' })

const { t } = useI18n()
const { colors, axisLabel, splitLine } = useChartTheme()

const seriesName = computed(() => props.seriesLabel || t('investors.series.investor'))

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
    valueFormatter: (v: unknown) =>
      v == null ? '--' : `${Number(v) >= 0 ? '+' : ''}${Number(v).toFixed(1)}%`,
  },
  xAxis: {
    type: 'category',
    data: props.points.map(p => p.label),
    boundaryGap: false,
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
      type: 'line',
      data: props.points.map(p => p.cumulativeReturnPct),
      smooth: true,
      symbol: 'none',
      lineStyle: { color: colors.primary, width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: colors.primary + '4D' },
            { offset: 1, color: colors.primary + '0D' },
          ],
        },
      },
    },
    {
      name: t('investors.series.spy'),
      type: 'line',
      data: props.points.map(p => p.spyCumulativeReturnPct),
      smooth: true,
      symbol: 'none',
      lineStyle: { color: colors.neutral, width: 2, type: 'dashed' },
    },
  ],
  animation: true,
  animationDuration: 400,
}))
</script>
