<template>
  <UModal
    v-model:open="openModel"
    :title="t('alerts.create.title')"
    :ui="{ content: 'max-w-xl' }"
  >
    <template #body>
      <form
        class="flex flex-col gap-4"
        @submit.prevent="handleSubmit"
      >
        <!-- Alert-type switch -->
        <div class="grid grid-cols-2 gap-2 rounded-lg bg-elevated p-1">
          <button
            v-for="option in alertTypeOptions"
            :key="option.value"
            type="button"
            class="rounded-md px-3 py-2 text-sm font-medium cursor-pointer transition-colors"
            :class="alertType === option.value
              ? 'bg-default text-highlighted shadow-sm'
              : 'text-muted hover:text-default'"
            @click="alertType = option.value"
          >
            {{ option.label }}
          </button>
        </div>

        <!-- Stock selection -->
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-medium text-muted uppercase tracking-wider">
            {{ t('alerts.create.stock') }}
          </label>
          <div
            v-if="selectedTicker"
            class="flex items-center gap-3 rounded-md bg-elevated px-3 py-2"
          >
            <StockLogo
              :symbol="selectedTicker"
              :url="selectedLogoUrl"
              class="size-8! text-xs"
            />
            <span class="text-sm font-semibold text-highlighted flex-1">{{ selectedTicker }}</span>
            <UButton
              icon="i-lucide-x"
              color="neutral"
              variant="ghost"
              size="xs"
              class="cursor-pointer"
              @click="clearSelectedStock"
            />
          </div>
          <!-- Results overlay the fields below (absolute) so the form doesn't
               reflow while typing/loading; the input spinner shows progress and
               the previous results stay visible until the new ones arrive. -->
          <div
            v-else
            class="relative"
          >
            <UInput
              v-model="searchTerm"
              :placeholder="t('alerts.create.stockPlaceholder')"
              icon="i-lucide-search"
              :loading="searchStatus === 'pending'"
              autofocus
              class="w-full"
            />
            <div
              v-if="searchTerm && searchResults !== null"
              class="absolute z-20 mt-1 w-full max-h-56 overflow-y-auto rounded-md
                border border-muted bg-default shadow-lg"
            >
              <button
                v-for="searchResult in searchResults"
                :key="searchResult.id"
                type="button"
                class="w-full flex items-center gap-3 px-3 py-2 hover:bg-accented cursor-pointer text-left"
                @click="selectStock(searchResult.ticker, searchResult.logoUrl)"
              >
                <StockLogo
                  :symbol="searchResult.ticker"
                  :url="searchResult.logoUrl"
                  class="size-7! text-xs"
                />
                <div class="min-w-0">
                  <p class="text-sm font-semibold text-highlighted">
                    {{ searchResult.ticker }}
                  </p>
                  <p class="text-xs text-muted truncate">
                    {{ searchResult.name }}
                  </p>
                </div>
              </button>
              <p
                v-if="searchStatus === 'success' && searchResults.length === 0"
                class="py-6 text-center text-sm text-muted"
              >
                {{ t('alerts.create.noResults') }}
              </p>
            </div>
          </div>
        </div>

        <!-- Metric-threshold fields -->
        <template v-if="alertType === ALERT_TYPE.MetricThreshold">
          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-medium text-muted uppercase tracking-wider">
              {{ t('alerts.create.metric') }}
            </label>
            <USelectMenu
              v-model="metricName"
              :items="metricItems"
              value-key="value"
              :placeholder="t('alerts.create.metricPlaceholder')"
              :loading="metricStatus === 'pending'"
              :ui="{ base: 'cursor-pointer' }"
            />
            <!-- Catalog is required to pick a metric — surface a load failure. -->
            <p
              v-if="metricStatus === 'error'"
              class="flex items-center gap-2 text-xs text-error-600 dark:text-error-400"
            >
              {{ t('alerts.create.metricLoadError') }}
              <button
                type="button"
                class="text-primary-500 hover:text-primary-600 dark:text-primary-400
                  dark:hover:text-primary-300 cursor-pointer underline"
                @click="ensureMetrics"
              >
                {{ t('alerts.create.retry') }}
              </button>
            </p>
          </div>

          <div class="grid grid-cols-2 gap-3">
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-medium text-muted uppercase tracking-wider">
                {{ t('alerts.create.operator') }}
              </label>
              <USelectMenu
                v-model="operator"
                :items="operatorItems"
                value-key="value"
                :search-input="false"
                :ui="{ base: 'cursor-pointer' }"
              />
            </div>
            <div class="flex flex-col gap-1.5">
              <label class="text-xs font-medium text-muted uppercase tracking-wider">
                {{ t('alerts.create.threshold') }}
              </label>
              <UInput
                v-model="thresholdValue"
                inputmode="decimal"
                :placeholder="t('alerts.create.thresholdPlaceholder')"
              />
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="text-xs font-medium text-muted uppercase tracking-wider">
              {{ t('alerts.create.frequency') }}
            </label>
            <USelectMenu
              v-model="frequency"
              :items="frequencyItems"
              value-key="value"
              :search-input="false"
              :ui="{ base: 'cursor-pointer' }"
            />
          </div>
        </template>

        <!-- Report-event fields -->
        <div
          v-else
          class="flex flex-col gap-1.5"
        >
          <label class="text-xs font-medium text-muted uppercase tracking-wider">
            {{ t('alerts.create.eventType') }}
          </label>
          <USelectMenu
            v-model="eventType"
            :items="eventTypeItems"
            value-key="value"
            :search-input="false"
            :ui="{ base: 'cursor-pointer' }"
          />
        </div>

        <!-- AI summary in the delivered notification (report alerts only). -->
        <div
          v-if="alertType === ALERT_TYPE.ReportEvent"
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

        <!-- Delivery channels -->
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
              :disabled="isChannelUnlinked(channel)"
              :ui="{ root: isChannelUnlinked(channel) ? '' : 'cursor-pointer' }"
              @update:model-value="toggleChannel(channel)"
            />
          </div>
          <!-- An unlinked channel can't be selected — point at Settings
            instead. At most one of the two channels can be unlinked (an
            account always has at least one login), so at most one line. -->
          <p
            v-for="channel in unlinkedChannels"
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

        <!-- Name -->
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-medium text-muted uppercase tracking-wider">
            {{ t('alerts.create.name') }}
          </label>
          <UInput
            v-model="name"
            :placeholder="t('alerts.create.namePlaceholder')"
            :maxlength="100"
          />
        </div>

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
            {{ t('alerts.create.submit') }}
          </UButton>
        </div>
      </form>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { refDebounced } from '@vueuse/core'
import type {
  AlertType,
  AlertOperator,
  AlertFrequency,
  AlertEventType,
  AlertDeliveryChannel,
  CreateAlertResponse,
  StockSearchResult,
} from '~/types/api-models'
import {
  ALERT_TYPE,
  ALERT_OPERATOR,
  ALERT_FREQUENCY,
  ALERT_EVENT_TYPE,
} from '~/types/api-models'
import {
  ALERT_OPERATOR_SYMBOL,
  ALERT_OPERATOR_ORDER,
  ALERT_DELIVERY_CHANNEL_ORDER,
} from '~/config/alerts'

const SEARCH_DEBOUNCE_MS = 300
const SEARCH_RESULT_LIMIT = 20

const props = defineProps<{
  open: boolean
  prefillTicker?: string
  prefillLogoUrl?: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'created': [result: CreateAlertResponse]
}>()

const { t } = useI18n()
const toast = useToast()
const { $api } = useNuxtApp()
const alertsApi = useAlertsApi()
const { groups: metricGroups, status: metricStatus, ensureLoaded: ensureMetrics } = useAlertMetrics()
const { isChannelLinked, isChannelUnlinked } = useAlertChannelLinks()

const openModel = computed({
  get: () => props.open,
  set: next => emit('update:open', next),
})

const alertType = ref<AlertType>(ALERT_TYPE.MetricThreshold)
const selectedTicker = ref<string | null>(null)
const selectedLogoUrl = ref<string | null>(null)

// Stock search (single-select) — same debounced pattern as AddStockDialog.
const searchTerm = ref('')
const searchTermDebounced = refDebounced(searchTerm, SEARCH_DEBOUNCE_MS)
const searchResults = ref<StockSearchResult[] | null>(null)
const searchStatus = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
// Monotonic guard so a slow earlier response can't overwrite a newer one
// (the previous results stay visible while a new query is in flight).
let searchRequestId = 0

watch(searchTermDebounced, async rawQuery => {
  const trimmedQuery = rawQuery.trim()
  if (!trimmedQuery) {
    searchResults.value = null
    searchStatus.value = 'idle'
    return
  }
  const currentRequestId = ++searchRequestId
  searchStatus.value = 'pending'
  try {
    const response = await $api<StockSearchResult[]>('/stocks/search', {
      params: { query: trimmedQuery, limit: SEARCH_RESULT_LIMIT },
    })
    if (currentRequestId !== searchRequestId) return
    searchResults.value = response
    searchStatus.value = 'success'
  } catch {
    if (currentRequestId !== searchRequestId) return
    searchStatus.value = 'error'
    searchResults.value = []
  }
})

function selectStock(ticker: string, logoUrl: string | null) {
  selectedTicker.value = ticker.toUpperCase()
  selectedLogoUrl.value = logoUrl
  searchTerm.value = ''
  searchResults.value = null
  searchStatus.value = 'idle'
}

function clearSelectedStock() {
  selectedTicker.value = null
  selectedLogoUrl.value = null
}

// Metric fields
const metricName = ref<string | undefined>(undefined)
const operator = ref<AlertOperator>(ALERT_OPERATOR.GreaterThan)
const thresholdValue = ref<string>('')
const frequency = ref<AlertFrequency>(ALERT_FREQUENCY.Annual)

// Report fields
const eventType = ref<AlertEventType>(ALERT_EVENT_TYPE.Earnings)
// Opt-out model — the delivered notification carries the AI summary unless
// the user turns it off.
const generateAiSummary = ref(true)

// Default the selection to the first channel the account can actually
// receive on (an account may be email-only or Discord-only).
function defaultDeliveryChannels(): AlertDeliveryChannel[] {
  const firstLinkedChannel = ALERT_DELIVERY_CHANNEL_ORDER.find(
    channel => isChannelLinked(channel),
  )
  return firstLinkedChannel ? [firstLinkedChannel] : []
}

// Common fields
const deliveryChannels = ref<AlertDeliveryChannel[]>(defaultDeliveryChannels())
const name = ref('')
const submitting = ref(false)
const errorMessage = ref<string | null>(null)

const channelOrder = ALERT_DELIVERY_CHANNEL_ORDER

const unlinkedChannels = computed(() =>
  channelOrder.filter(channel => isChannelUnlinked(channel)),
)

const alertTypeOptions = computed(() => [
  { value: ALERT_TYPE.MetricThreshold, label: t('alerts.type.MetricThreshold') },
  { value: ALERT_TYPE.ReportEvent, label: t('alerts.type.ReportEvent') },
])

// A metric token can appear under several sources; it is still one valid token,
// so dedupe into a single searchable list keyed by the token.
const metricItems = computed(() => {
  const seenTokens = new Set<string>()
  const items: { label: string, value: string }[] = []
  for (const group of metricGroups.value) {
    for (const token of group.metrics) {
      if (seenTokens.has(token)) continue
      seenTokens.add(token)
      items.push({ label: humanizeMetricName(token), value: token })
    }
  }
  return items.sort((left, right) => left.label.localeCompare(right.label))
})

const operatorItems = computed(() =>
  ALERT_OPERATOR_ORDER.map(operatorValue => ({
    label: ALERT_OPERATOR_SYMBOL[operatorValue],
    value: operatorValue,
  })),
)

const frequencyItems = computed(() =>
  Object.values(ALERT_FREQUENCY).map(frequencyValue => ({
    label: t(`alerts.frequency.${frequencyValue}`),
    value: frequencyValue,
  })),
)

const eventTypeItems = computed(() =>
  Object.values(ALERT_EVENT_TYPE).map(eventTypeValue => ({
    label: t(`alerts.eventType.${eventTypeValue}`),
    value: eventTypeValue,
  })),
)

function toggleChannel(channel: AlertDeliveryChannel) {
  if (deliveryChannels.value.includes(channel)) {
    deliveryChannels.value = deliveryChannels.value.filter(existing => existing !== channel)
  } else {
    deliveryChannels.value = [...deliveryChannels.value, channel]
  }
}

const isValid = computed(() => {
  if (!selectedTicker.value) return false
  if (name.value.trim().length === 0 || name.value.length > 100) return false
  if (deliveryChannels.value.length === 0) return false
  if (alertType.value === ALERT_TYPE.MetricThreshold) {
    return Boolean(metricName.value) && parsedThreshold.value !== null
  }
  return true
})

// The threshold is a free-text field (accepts large money or fractional
// ratios, and a comma decimal separator for cs users); parse to a number, or
// null when empty / not a valid number.
const parsedThreshold = computed<number | null>(() => {
  const trimmed = thresholdValue.value.trim()
  if (trimmed.length === 0) return null
  const parsed = Number(trimmed.replace(',', '.'))
  return Number.isNaN(parsed) ? null : parsed
})

async function handleSubmit() {
  if (!isValid.value || !selectedTicker.value) return
  submitting.value = true
  errorMessage.value = null
  try {
    let created: CreateAlertResponse
    if (alertType.value === ALERT_TYPE.MetricThreshold) {
      created = await alertsApi.createMetricAlert({
        ticker: selectedTicker.value,
        metricName: metricName.value as string,
        operator: operator.value,
        thresholdValue: parsedThreshold.value as number,
        frequency: frequency.value,
        deliveryChannels: deliveryChannels.value,
        name: name.value.trim(),
      })
    } else {
      created = await alertsApi.createReportAlert({
        ticker: selectedTicker.value,
        eventType: eventType.value,
        deliveryChannels: deliveryChannels.value,
        name: name.value.trim(),
        generateAiSummary: generateAiSummary.value,
      })
    }
    // At the enabled-alert limit the BE saves the alert DISABLED instead of
    // failing — tell the user (toast lives here because the modal is also
    // opened from the stock-detail heading).
    if (created.createdDisabled) {
      toast.add({
        title: t('alerts.limit.createdDisabled'),
        color: 'warning',
        icon: 'i-lucide-bell-off',
      })
    }
    emit('created', created)
    openModel.value = false
  } catch (createError) {
    errorMessage.value = extractAlertErrorMessage(createError, t('alerts.create.genericError'))
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  alertType.value = ALERT_TYPE.MetricThreshold
  selectedTicker.value = props.prefillTicker ? props.prefillTicker.toUpperCase() : null
  selectedLogoUrl.value = props.prefillLogoUrl ?? null
  searchTerm.value = ''
  searchResults.value = null
  searchStatus.value = 'idle'
  metricName.value = undefined
  operator.value = ALERT_OPERATOR.GreaterThan
  thresholdValue.value = ''
  frequency.value = ALERT_FREQUENCY.Annual
  eventType.value = ALERT_EVENT_TYPE.Earnings
  generateAiSummary.value = true
  deliveryChannels.value = defaultDeliveryChannels()
  name.value = ''
  errorMessage.value = null
}

watch(
  () => props.open,
  isNowOpen => {
    if (isNowOpen) {
      resetForm()
      ensureMetrics()
    }
  },
)
</script>
