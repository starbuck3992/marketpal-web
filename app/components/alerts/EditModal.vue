<template>
  <UModal
    v-model:open="openModel"
    :title="t('alerts.edit.title')"
    :ui="{ content: 'max-w-md' }"
  >
    <template #body>
      <form
        class="flex flex-col gap-4"
        @submit.prevent="handleSubmit"
      >
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-medium text-muted uppercase tracking-wider">
            {{ t('alerts.create.name') }}
          </label>
          <UInput
            v-model="name"
            :maxlength="100"
            autofocus
          />
        </div>

        <div class="flex flex-col gap-2">
          <label class="text-xs font-medium text-muted uppercase tracking-wider">
            {{ t('alerts.create.channels') }}
          </label>
          <div class="flex gap-4">
            <UCheckbox
              v-for="channel in channelOrder"
              :key="channel"
              :model-value="deliveryChannels.includes(channel)"
              :label="t(`alerts.channel.${channel}`)"
              :disabled="isChannelCheckBlocked(channel)"
              :ui="{ root: isChannelCheckBlocked(channel) ? '' : 'cursor-pointer' }"
              @update:model-value="toggleChannel(channel)"
            />
          </div>
          <!-- A still-selected channel that is no longer linked will fail to
            deliver — warn, but keep it uncheckable-only (the user must be
            able to uncheck it to fix the alert). -->
          <p
            v-for="channel in unlinkedSelectedChannels"
            :key="`unlinked-selected-${channel}`"
            class="text-xs text-warning-600 dark:text-warning-400"
          >
            {{ t('alerts.channelLink.selectedNotLinked', {
              channel: t(`alerts.channel.${channel}`),
            }) }}
            <NuxtLink
              to="/settings"
              class="text-primary-500 hover:text-primary-600 dark:text-primary-400
                dark:hover:text-primary-300 underline"
            >
              {{ t('alerts.channelLink.linkCta') }}
            </NuxtLink>
          </p>
          <!-- An unlinked channel can't be newly selected — point at Settings. -->
          <p
            v-for="channel in unlinkedUnselectedChannels"
            :key="`unlinked-${channel}`"
            class="text-xs text-muted"
          >
            {{ t('alerts.channelLink.notLinked', { channel: t(`alerts.channel.${channel}`) }) }}
            <NuxtLink
              to="/settings"
              class="text-primary-500 hover:text-primary-600 dark:text-primary-400
                dark:hover:text-primary-300 underline"
            >
              {{ t('alerts.channelLink.linkCta') }}
            </NuxtLink>
          </p>
        </div>

        <USwitch
          :model-value="isEnabled"
          :label="t('alerts.edit.enabled')"
          :ui="{ root: 'cursor-pointer' }"
          @update:model-value="value => (isEnabled = value)"
        />

        <!-- AI summary in the delivered notification — report alerts only
          (generateAiSummary is null on metric alerts). -->
        <div
          v-if="isReportAlert"
          class="flex flex-col gap-1.5"
        >
          <USwitch
            :model-value="generateAiSummary"
            :label="t('alerts.aiSummary.label')"
            :ui="{ root: 'cursor-pointer' }"
            @update:model-value="value => (generateAiSummary = value)"
          />
          <p class="text-xs text-dimmed">
            {{ t('alerts.aiSummary.hint') }}
          </p>
        </div>

        <!-- The rule itself is immutable — delete + recreate to change it. -->
        <p class="text-xs text-dimmed">
          {{ t('alerts.edit.ruleImmutable') }}
        </p>

        <p
          v-if="errorMessage"
          class="text-sm text-error-600 dark:text-error-400"
        >
          {{ errorMessage }}
        </p>

        <div class="flex justify-end gap-2 pt-2 border-t border-muted">
          <UButton
            color="neutral"
            variant="ghost"
            class="cursor-pointer"
            :disabled="submitting"
            @click="openModel = false"
          >
            {{ t('alerts.create.cancel') }}
          </UButton>
          <UButton
            type="submit"
            color="primary"
            class="cursor-pointer"
            :loading="submitting"
            :disabled="!isValid || submitting"
          >
            {{ t('alerts.edit.submit') }}
          </UButton>
        </div>
      </form>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import type { AlertDto, AlertDeliveryChannel, UpdateAlertRequest } from '~/types/api-models'
import { ALERT_TYPE } from '~/types/api-models'
import { ALERT_DELIVERY_CHANNEL_ORDER } from '~/config/alerts'

const props = defineProps<{
  open: boolean
  alert: AlertDto
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'updated': [alert: AlertDto]
}>()

const { t } = useI18n()
const alertsApi = useAlertsApi()
const { isChannelUnlinked } = useAlertChannelLinks()

const openModel = computed({
  get: () => props.open,
  set: next => emit('update:open', next),
})

const channelOrder = ALERT_DELIVERY_CHANNEL_ORDER

const name = ref('')
const isEnabled = ref(true)
const deliveryChannels = ref<AlertDeliveryChannel[]>([])
const generateAiSummary = ref(true)
const submitting = ref(false)
const errorMessage = ref<string | null>(null)

const isReportAlert = computed(() => props.alert.type === ALERT_TYPE.ReportEvent)

function toggleChannel(channel: AlertDeliveryChannel) {
  if (deliveryChannels.value.includes(channel)) {
    deliveryChannels.value = deliveryChannels.value.filter(existing => existing !== channel)
  } else {
    deliveryChannels.value = [...deliveryChannels.value, channel]
  }
}

// An unlinked channel can't be CHECKED, but a checked one must stay
// uncheckable-only — otherwise an alert whose channel got unlinked after
// creation could never be fixed from this form.
function isChannelCheckBlocked(channel: AlertDeliveryChannel): boolean {
  return isChannelUnlinked(channel) && !deliveryChannels.value.includes(channel)
}

const unlinkedSelectedChannels = computed(() =>
  channelOrder.filter(
    channel => isChannelUnlinked(channel) && deliveryChannels.value.includes(channel),
  ),
)

const unlinkedUnselectedChannels = computed(() =>
  channelOrder.filter(
    channel => isChannelUnlinked(channel) && !deliveryChannels.value.includes(channel),
  ),
)

const isValid = computed(
  () =>
    name.value.trim().length > 0
    && name.value.length <= 100
    && deliveryChannels.value.length > 0,
)

async function handleSubmit() {
  if (!isValid.value) return
  submitting.value = true
  errorMessage.value = null
  try {
    const updateRequest: UpdateAlertRequest = {
      name: name.value.trim(),
      isEnabled: isEnabled.value,
      deliveryChannels: deliveryChannels.value,
    }
    // Report alerts only — the field is not applicable to metric alerts.
    if (isReportAlert.value) {
      updateRequest.generateAiSummary = generateAiSummary.value
    }
    const updated = await alertsApi.updateAlert(props.alert.id, updateRequest)
    emit('updated', updated)
    openModel.value = false
  } catch (updateError) {
    errorMessage.value = extractAlertErrorMessage(updateError, t('alerts.edit.genericError'))
  } finally {
    submitting.value = false
  }
}

// Seed the form from the alert each time the modal opens. `immediate` covers
// the very first open, where the parent's v-if mounts this component with
// `open` already true — a non-immediate watch never fires then and the form
// would stay blank.
watch(
  () => props.open,
  isNowOpen => {
    if (isNowOpen) {
      name.value = props.alert.name
      isEnabled.value = props.alert.isEnabled
      deliveryChannels.value = [...props.alert.deliveryChannels]
      generateAiSummary.value = props.alert.generateAiSummary ?? true
      errorMessage.value = null
    }
  },
  { immediate: true },
)
</script>
