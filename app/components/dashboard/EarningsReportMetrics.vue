<template>
  <div ref="rootRef">
    <DashboardReportMetricsGrid
      :data="report.keyMetrics.value"
      :loading="report.keyStatus.value === 'idle' || report.keyStatus.value === 'pending'"
      tile-class="bg-accented"
    />
  </div>
</template>

<script setup lang="ts">
import { useElementVisibility } from '@vueuse/core'

// Lazy per-card report metrics — fetches the 10 key metrics only once the card
// scrolls into the viewport (the BE warns against batching key-metrics/ratios
// on hot paths, so we avoid firing for every row on page load).
const props = defineProps<{
  ticker: string
  fiscalYear: number | null
  period: string | null
}>()

const report = useEarningsReport()
const rootRef = ref<HTMLElement | null>(null)
const visible = useElementVisibility(rootRef)

watch(
  visible,
  isVisible => {
    if (!isVisible || report.keyStatus.value !== 'idle') return
    if (props.fiscalYear == null || !props.period) return
    report.loadKeyMetrics({
      ticker: props.ticker,
      fiscalYear: props.fiscalYear,
      period: props.period,
    })
  },
  { immediate: true },
)
</script>
