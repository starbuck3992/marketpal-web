<template>
  <UPopover
    mode="hover"
    :open-delay="150"
    :close-delay="200"
  >
    <div class="flex items-center gap-1 min-w-0 truncate">
      <span
        class="inline-block size-1.5 rounded-full shrink-0"
        :class="dotClass"
      />
      <span class="font-semibold truncate">{{ row.ticker }}</span>
      <span
        v-if="epsLabel"
        class="ml-auto text-[10px] tabular-nums opacity-80"
      >
        {{ epsLabel }}
      </span>
    </div>

    <template #content>
      <div class="p-3 min-w-56 text-sm">
        <p class="font-semibold text-highlighted mb-2">
          {{ row.ticker }} — {{ row.stockName }}
        </p>
        <dl class="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
          <dt class="text-muted">
            {{ $t('calendar.details.time') }}
          </dt>
          <dd class="text-highlighted text-right">
            {{ announcementTimeLabel }}
          </dd>

          <dt class="text-muted">
            {{ $t('calendar.details.epsEstimated') }}
          </dt>
          <dd class="text-highlighted text-right">
            {{ formatRatio(row.epsEstimated) }}
          </dd>

          <dt class="text-muted">
            {{ $t('calendar.details.epsActual') }}
          </dt>
          <dd
            class="text-right"
            :class="outcomeTextClass"
          >
            {{ formatRatio(row.epsActual) }}
          </dd>

          <dt class="text-muted">
            {{ $t('calendar.details.revenueEstimated') }}
          </dt>
          <dd class="text-highlighted text-right">
            {{ formatCompact(row.revenueEstimated) }}
          </dd>

          <dt class="text-muted">
            {{ $t('calendar.details.revenueActual') }}
          </dt>
          <dd class="text-highlighted text-right">
            {{ formatCompact(row.revenueActual) }}
          </dd>
        </dl>
        <p
          v-if="outcomeLabel"
          class="mt-2 text-xs font-medium"
          :class="outcomeTextClass"
        >
          {{ outcomeLabel }}
        </p>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import type { EarningsCalendar } from '~/types/api-models'

const props = defineProps<{ row: EarningsCalendar }>()

const { t } = useI18n()
const { formatCompact, formatRatio } = useFormatters()

type Outcome = 'beat' | 'miss' | 'upcoming'

const outcome = computed<Outcome>(() => {
  if (props.row.epsActual == null || props.row.epsEstimated == null) return 'upcoming'
  if (props.row.epsActual > props.row.epsEstimated) return 'beat'
  if (props.row.epsActual < props.row.epsEstimated) return 'miss'
  return 'upcoming'
})

const dotClass = computed(() => ({
  'bg-success-500': outcome.value === 'beat',
  'bg-error-500': outcome.value === 'miss',
  'bg-primary-500': outcome.value === 'upcoming',
}))

const outcomeTextClass = computed(() => ({
  'text-success-600 dark:text-success-400': outcome.value === 'beat',
  'text-error-600 dark:text-error-400': outcome.value === 'miss',
  'text-highlighted': outcome.value === 'upcoming',
}))

const epsLabel = computed(() => {
  if (outcome.value === 'upcoming')
    return props.row.epsEstimated != null ? `~${formatRatio(props.row.epsEstimated)}` : ''
  return props.row.epsActual != null ? formatRatio(props.row.epsActual) : ''
})

const announcementTimeLabel = computed(() => {
  const at = props.row.announcementTime
  if (!at) return '--'
  const upper = at.toUpperCase()
  if (upper === 'BMO') return t('calendar.time.bmo')
  if (upper === 'AMC') return t('calendar.time.amc')
  if (upper === 'DMH') return t('calendar.time.dmh')
  return at
})

const outcomeLabel = computed(() => {
  if (outcome.value === 'beat') return t('calendar.details.beat')
  if (outcome.value === 'miss') return t('calendar.details.miss')
  return ''
})
</script>
