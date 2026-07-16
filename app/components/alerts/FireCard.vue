<template>
  <article
    class="rounded-xl bg-elevated p-4 border border-transparent hover:border-muted
      transition-colors"
  >
    <div class="flex items-start gap-3">
      <StockLogo
        :symbol="fire.ticker"
        :url="logoUrl ?? null"
        class="size-10! text-sm shrink-0 mt-0.5"
      />

      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2 flex-wrap">
          <p class="text-sm font-bold text-highlighted">
            {{ fire.ticker }}
          </p>
          <span class="text-sm text-default">{{ fireLabel }}</span>
        </div>
        <!-- Interpolated text is escaped by Vue — alertName is user-supplied. -->
        <p class="mt-1 text-xs text-muted truncate">
          {{ fire.alertName }}
        </p>
      </div>

      <div class="flex flex-col items-end gap-1.5 shrink-0">
        <UBadge
          :color="statusColor"
          variant="subtle"
          size="sm"
        >
          {{ t(`alerts.fireStatus.${fire.status}`) }}
        </UBadge>
        <time
          class="text-xs text-dimmed"
          :title="formatDate(fire.triggeredAt, {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            timeZoneName: 'short',
          })"
        >
          {{ formatTimeAgo(fire.triggeredAt) }}
        </time>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { AlertFireDto } from '~/types/api-models'
import { ALERT_TYPE, ALERT_EVENT_TYPE, ALERT_FIRE_STATUS } from '~/types/api-models'

const props = defineProps<{
  fire: AlertFireDto
  logoUrl?: string | null
}>()

const { t } = useI18n()
const { formatCompact, formatDate } = useFormatters()
const { formatTimeAgo } = useTimeAgo()

// One line describing the fire, branched on its shape. The parenthesised
// period/date suffix is data (language-neutral label or English-formatted
// date), so it is appended outside the i18n template.
const fireLabel = computed(() => {
  if (props.fire.type === ALERT_TYPE.MetricThreshold) {
    const base = t('alerts.history.metricFire', {
      metric: humanizeMetricName(props.fire.metricName ?? ''),
      observed: formatCompact(props.fire.observedValue),
      threshold: formatCompact(props.fire.thresholdValueAtFire),
    })
    return props.fire.firedForPeriod ? `${base} (${props.fire.firedForPeriod})` : base
  }
  if (props.fire.eventType === ALERT_EVENT_TYPE.Earnings) {
    const base = t('alerts.history.earningsFire')
    return props.fire.firedForPeriod
      ? `${base} (${formatDate(props.fire.firedForPeriod)})`
      : base
  }
  return t('alerts.history.insiderFire')
})

// Delivery status chip: Pending neutral, Sent success, Failed muted error.
const statusColor = computed(() => {
  if (props.fire.status === ALERT_FIRE_STATUS.Sent) return 'success' as const
  if (props.fire.status === ALERT_FIRE_STATUS.Failed) return 'error' as const
  return 'neutral' as const
})
</script>
