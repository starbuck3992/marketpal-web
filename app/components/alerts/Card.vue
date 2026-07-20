<template>
  <article
    class="rounded-xl bg-elevated p-4 border border-transparent hover:border-muted transition-colors"
    :class="{ 'opacity-60': !alert.isEnabled }"
  >
    <div class="flex items-start gap-3">
      <StockLogo
        :symbol="alert.ticker"
        :url="logoUrl ?? null"
        class="size-10! text-sm shrink-0 mt-0.5"
      />

      <div class="min-w-0 flex-1">
        <div class="flex items-center gap-2 flex-wrap">
          <p class="text-sm font-bold text-highlighted">
            {{ alert.ticker }}
          </p>
          <span class="text-sm text-default truncate">{{ alert.name }}</span>
        </div>

        <div class="mt-2 flex items-center gap-2 flex-wrap">
          <span
            class="inline-flex items-center gap-1 rounded-md bg-accented px-2 py-1
              text-xs font-medium text-muted tabular-nums"
          >
            {{ ruleLabel }}
          </span>
          <!-- A channel that is no longer linked to the account will fail to
            deliver (the BE marks such fires Failed) — flag it in warning
            color so the alert doesn't look healthy while it silently fails. -->
          <span
            v-for="channel in alert.deliveryChannels"
            :key="channel"
            class="inline-flex items-center gap-1 text-xs"
            :class="isChannelUnlinked(channel) ? 'text-warning-500' : 'text-dimmed'"
            :title="isChannelUnlinked(channel)
              ? t('alerts.channelLink.cardTooltip', { channel: t(`alerts.channel.${channel}`) })
              : t(`alerts.channel.${channel}`)"
          >
            <UIcon
              :name="channelIcon(channel)"
              class="size-3.5"
            />
            <UIcon
              v-if="isChannelUnlinked(channel)"
              name="i-lucide-triangle-alert"
              class="size-3"
            />
          </span>
          <!-- Report alerts with the AI summary ON deliver AI prose in the
            notification (generateAiSummary is null on metric alerts). -->
          <span
            v-if="alert.generateAiSummary === true"
            class="inline-flex items-center text-xs text-dimmed"
            :title="t('alerts.aiSummary.cardTooltip')"
          >
            <UIcon
              name="i-lucide-sparkles"
              class="size-3.5"
            />
          </span>
        </div>
      </div>

      <div class="flex items-center gap-1 shrink-0">
        <!-- Only the disabled→enabled transition is gated by the plan limit;
          disabling an enabled alert is always allowed. -->
        <USwitch
          :model-value="alert.isEnabled"
          :disabled="isEnableBlocked"
          :ui="{ root: isEnableBlocked ? '' : 'cursor-pointer' }"
          :title="isEnableBlocked ? t('alerts.limit.atLimitTooltip') : t('alerts.card.toggle')"
          @update:model-value="emit('toggle')"
        />
        <UButton
          icon="i-lucide-pencil"
          color="neutral"
          variant="ghost"
          size="sm"
          class="cursor-pointer"
          :title="t('alerts.card.edit')"
          @click="emit('edit')"
        />
        <UButton
          icon="i-lucide-trash-2"
          color="neutral"
          variant="ghost"
          size="sm"
          class="cursor-pointer"
          :title="t('alerts.card.delete')"
          @click="emit('delete')"
        />
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import type { AlertDto, AlertDeliveryChannel } from '~/types/api-models'
import { ALERT_TYPE } from '~/types/api-models'
import {
  ALERT_OPERATOR_SYMBOL,
  ALERT_DELIVERY_CHANNEL_ICON,
} from '~/config/alerts'

const props = defineProps<{
  alert: AlertDto
  logoUrl?: string | null
  // True when the user is at their plan's enabled-alert limit — blocks
  // turning a disabled alert on (turning off stays possible).
  enableBlocked?: boolean
}>()

const emit = defineEmits<{
  toggle: []
  edit: []
  delete: []
}>()

const { t } = useI18n()
const { formatCompact } = useFormatters()
const { isChannelUnlinked } = useAlertChannelLinks()

const isEnableBlocked = computed(
  () => !props.alert.isEnabled && props.enableBlocked === true,
)

// Compact, mostly language-neutral rule summary. Metric alerts read
// "Revenue > 400B · Annual"; report alerts read the localized event label.
const ruleLabel = computed(() => {
  if (props.alert.type === ALERT_TYPE.MetricThreshold) {
    const metric = humanizeMetricName(props.alert.metricName ?? '')
    const operator = props.alert.operator
      ? ALERT_OPERATOR_SYMBOL[props.alert.operator]
      : ''
    const value = formatCompact(props.alert.thresholdValue)
    const frequency = props.alert.frequency
      ? ` · ${t(`alerts.frequency.${props.alert.frequency}`)}`
      : ''
    return `${metric} ${operator} ${value}${frequency}`
  }
  return props.alert.eventType
    ? t(`alerts.eventType.${props.alert.eventType}`)
    : ''
})

function channelIcon(channel: AlertDeliveryChannel) {
  return ALERT_DELIVERY_CHANNEL_ICON[channel]
}
</script>
