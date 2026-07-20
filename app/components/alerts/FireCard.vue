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

    <!-- Verbatim server diagnostic of the last delivery attempt (free text,
      never parsed): the cause on Failed rows, a partial-delivery note on Sent
      rows (one channel delivered, another didn't). Hidden while Pending —
      those reasons are transient retry states. -->
    <p
      v-if="showFailedReason"
      class="mt-2 text-xs text-error-600 dark:text-error-400 break-words"
    >
      {{ fire.lastError }}
    </p>
    <p
      v-else-if="showPartialDeliveryNote"
      class="mt-2 text-xs text-warning-600 dark:text-warning-400 break-words"
    >
      {{ t('alerts.history.partialDelivery', { reason: fire.lastError }) }}
    </p>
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

// lastError is not "Failed-only": a Sent row carries it when delivery was
// partial. Frame it per status — the cause on Failed, a soft note on Sent.
const showFailedReason = computed(
  () => props.fire.status === ALERT_FIRE_STATUS.Failed && props.fire.lastError != null,
)
const showPartialDeliveryNote = computed(
  () => props.fire.status === ALERT_FIRE_STATUS.Sent && props.fire.lastError != null,
)
</script>
