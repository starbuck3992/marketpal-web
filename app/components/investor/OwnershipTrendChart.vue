<template>
  <div class="rounded-xl bg-elevated p-4">
    <div class="flex items-center justify-between gap-2 mb-3">
      <div class="flex items-center gap-2">
        <p class="text-xs font-medium text-muted">
          {{ $t('investors.stockTab.ownershipTrend') }}
        </p>
      </div>
      <ViewToggle
        v-if="hasData"
        v-model="metric"
        :items="metricItems"
      />
    </div>

    <DeferredChart
      v-if="hasData"
      :option="option"
      height="240px"
    />
    <p
      v-else
      class="text-xs text-dimmed py-10 text-center"
    >
      {{ $t('investors.stockTab.ownershipTrendEmpty') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { StockInvestorHistoryPoint } from '~/types/api-models'

const props = defineProps<{
  points: StockInvestorHistoryPoint[]
}>()

const { t } = useI18n()
const { formatCompact, formatInteger } = useFormatters()
const { colors, axisLabel, splitLine } = useChartTheme()

const hasData = computed(() => props.points.length > 0)

const metric = ref<'holders' | 'value'>('value')
const metricItems = computed(() => [
  { label: t('investors.stockTab.trendValue'), value: 'value', icon: 'i-lucide-banknote' },
  { label: t('investors.stockTab.trendHolders'), value: 'holders', icon: 'i-lucide-users' },
])

const option = computed<ECOption>(() => {
  const isValue = metric.value === 'value'
  return {
    grid: { left: 8, right: 12, top: 12, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      confine: true,
      axisPointer: { type: 'shadow' },
      valueFormatter: (v: unknown) =>
        v == null
          ? '--'
          : isValue
            ? formatCompact(Number(v), 'USD')
            : formatInteger(Number(v)),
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
      axisLabel: {
        fontSize: 10,
        color: axisLabel.value,
        formatter: (v: number) => (isValue ? formatCompact(v, 'USD') : formatInteger(v)),
      },
      splitLine: { lineStyle: { color: splitLine.value } },
    },
    series: [
      {
        type: 'bar',
        data: props.points.map(p => (isValue ? p.totalValueUsd : p.holdersCount)),
        itemStyle: { color: colors.primary, borderRadius: [3, 3, 0, 0] },
        barMaxWidth: 32,
      },
    ],
    animation: true,
    animationDuration: 400,
  }
})
</script>
