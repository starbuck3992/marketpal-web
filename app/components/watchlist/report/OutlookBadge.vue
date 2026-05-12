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
import type { StockReportItem } from '~/types/api-models'

const props = defineProps<{
  outlook: StockReportItem['outlook']
}>()

const { t } = useI18n()

const label = computed(() => t(`watchlist.report.outlook.${props.outlook}`))

const badgeClass = computed(() => {
  if (props.outlook === 'Bullish') {
    return 'bg-success-100 text-success-700 dark:bg-success-950 dark:text-success-300'
  }
  if (props.outlook === 'Bearish') {
    return 'bg-error-100 text-error-700 dark:bg-error-950 dark:text-error-300'
  }
  return 'bg-elevated text-muted'
})

const badgeIcon = computed(() => {
  if (props.outlook === 'Bullish') return 'i-lucide-trending-up'
  if (props.outlook === 'Bearish') return 'i-lucide-trending-down'
  return 'i-lucide-minus'
})
</script>
