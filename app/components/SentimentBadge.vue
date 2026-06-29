<template>
  <span
    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold"
    :class="badgeClass"
  >
    <UIcon
      :name="badgeIcon"
      class="size-3.5"
    />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import type { SentimentDirection } from '~/types/api-models'

// Shared Bullish / Bearish / Neutral pill. Used by the watchlist weekly report
// (StockReportItem.outlook) and the dashboard AI summaries (earnings.outlook /
// insider.sentiment). Colors come from the design tokens — never hardcode hex.
const props = defineProps<{
  value: SentimentDirection
}>()

const { t } = useI18n()

const label = computed(() => t(`sentiment.${props.value}`))

const badgeClass = computed(() => {
  if (props.value === 'Bullish') {
    return 'bg-success-100 text-success-700 dark:bg-success-950 dark:text-success-300'
  }
  if (props.value === 'Bearish') {
    return 'bg-error-100 text-error-700 dark:bg-error-950 dark:text-error-300'
  }
  return 'bg-elevated text-muted'
})

const badgeIcon = computed(() => {
  if (props.value === 'Bullish') return 'i-lucide-trending-up'
  if (props.value === 'Bearish') return 'i-lucide-trending-down'
  return 'i-lucide-minus'
})
</script>
