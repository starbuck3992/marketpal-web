<template>
  <span
    v-if="info"
    class="text-xs font-medium whitespace-nowrap tabular-nums"
    :class="info.positive ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400'"
  >
    {{ info.label }}
  </span>
</template>

<script setup lang="ts">
// StableBread-style "Recent Activity" label: the position change expressed as a
// share-count percentage — "Add 203.99%", "Reduce 35.17%", "Buy", "Sell 100%".
// The magnitude is derived entirely on the FE from the current share count and
// the reported delta (prev = shares − sharesDelta), so no BE field is needed.
// Renders nothing for an unchanged hold.
const props = defineProps<{
  action?: string | null
  isNew?: boolean | null
  isSoldOut?: boolean | null
  shares: number
  sharesDelta?: number | null
}>()

const { t } = useI18n()
const { formatPercent } = useFormatters()

const info = computed<{ label: string, positive: boolean } | null>(() => {
  // Per-holding transaction rows carry only the action string, not the flags —
  // recognize the BE's "sold-out" marker so exits don't read as "Reduce 100%".
  if (props.isNew) return { label: t('investors.recentActivity.buy'), positive: true }
  if (props.isSoldOut || props.action?.toLowerCase() === 'sold-out')
    return { label: t('investors.recentActivity.sellAll'), positive: false }

  const delta = props.sharesDelta ?? 0
  if (delta === 0) return null

  const prev = props.shares - delta
  // No prior baseline to compute a % against — fall back to a plain buy/sell.
  if (prev <= 0) {
    return delta > 0
      ? { label: t('investors.recentActivity.buy'), positive: true }
      : { label: t('investors.recentActivity.sellAll'), positive: false }
  }

  const pct = formatPercent((Math.abs(delta) / prev) * 100, 2)
  return delta > 0
    ? { label: t('investors.recentActivity.add', { pct }), positive: true }
    : { label: t('investors.recentActivity.reduce', { pct }), positive: false }
})
</script>
