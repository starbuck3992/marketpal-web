<template>
  <div class="space-y-3">
    <!-- Top row: history dropdown + auto-generate toggle + desktop generate button -->
    <div class="flex items-center justify-between gap-3 flex-wrap">
      <div class="flex items-center gap-3 flex-wrap">
        <WatchlistReportHistoryDropdown
          :history="report.history.value"
          :selected-report-id="report.selectedReportId.value"
          @select="(id) => emit('select-report', id)"
        />

        <USwitch
          :model-value="autoGenerate"
          :disabled="autoGenerateUpdating"
          :label="t('watchlist.report.autoGenerate.label')"
          :ui="{ root: 'cursor-pointer' }"
          :title="t('watchlist.report.autoGenerate.description')"
          @update:model-value="value => emit('toggle-auto-generate', value)"
        />
      </div>

      <UButton
        v-if="hasTickers"
        icon="i-lucide-sparkles"
        color="primary"
        size="sm"
        class="hidden sm:inline-flex cursor-pointer"
        :loading="report.generating.value"
        :disabled="!canGenerate"
        :title="generateTitle"
        @click="emit('generate')"
      >
        {{ generateLabel }}
      </UButton>
    </div>

    <!-- Mobile full-width generate button — primary action on small screens -->
    <UButton
      v-if="hasTickers"
      icon="i-lucide-sparkles"
      color="primary"
      block
      class="sm:hidden cursor-pointer"
      :loading="report.generating.value"
      :disabled="!canGenerate"
      :title="generateTitle"
      @click="emit('generate')"
    >
      {{ generateLabel }}
    </UButton>
  </div>
</template>

<script setup lang="ts">
import type { WatchlistReportInstance } from '~/composables/useWatchlistReport'

const props = defineProps<{
  report: WatchlistReportInstance
  hasTickers: boolean
  autoGenerate: boolean
  autoGenerateUpdating: boolean
}>()

const emit = defineEmits<{
  generate: []
  'select-report': [reportId: string]
  'toggle-auto-generate': [enabled: boolean]
}>()

const { t } = useI18n()
const { formatDate } = useFormatters()

const canGenerate = computed(
  () =>
    props.hasTickers &&
    !props.report.generating.value &&
    props.report.canGenerateThisWeek.value,
)

const generateLabel = computed(() => {
  if (props.report.generating.value) return t('watchlist.report.generating')
  if (
    !props.report.canGenerateThisWeek.value &&
    props.report.latestSummary.value
  ) {
    return t('watchlist.report.alreadyGenerated')
  }
  return t('watchlist.report.generate')
})

const generateTitle = computed(() => {
  const latest = props.report.latestSummary.value
  if (!props.report.canGenerateThisWeek.value && latest) {
    return t('watchlist.report.weekOf', {
      start: formatDate(latest.periodStart),
      end: formatDate(latest.periodEnd),
    })
  }
  return ''
})
</script>
