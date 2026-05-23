<template>
  <UPopover
    v-if="history.length > 0"
    mode="click"
    :content="{ align: 'end' }"
  >
    <button
      type="button"
      class="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-default bg-elevated hover:bg-accented border border-default cursor-pointer transition-colors"
    >
      <UIcon
        name="i-lucide-calendar"
        class="size-4 text-muted"
      />
      <span>{{ currentLabel }}</span>
      <UIcon
        name="i-lucide-chevron-down"
        class="size-4 text-muted"
      />
    </button>
    <template #content>
      <div class="p-1 min-w-64 max-h-72 overflow-y-auto">
        <button
          v-for="entry in history"
          :key="entry.id"
          type="button"
          class="w-full flex items-center justify-between gap-2 px-3 py-2 text-sm rounded-md cursor-pointer transition-colors"
          :class="entry.id === selectedReportId
            ? 'bg-primary-50 dark:bg-primary-950 text-primary-700 dark:text-primary-300 font-medium'
            : 'text-muted hover:text-highlighted hover:bg-accented'"
          @click="emit('select', entry.id)"
        >
          <span>{{ labelFor(entry) }}</span>
          <UIcon
            v-if="entry.id === selectedReportId"
            name="i-lucide-check"
            class="size-4 shrink-0"
          />
        </button>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import type { ReportSummary } from '~/types/api-models'

const props = defineProps<{
  history: ReportSummary[]
  selectedReportId: string | null
}>()

const emit = defineEmits<{
  select: [reportId: string]
}>()

const { t } = useI18n()
const { formatDate } = useFormatters()

function labelFor(entry: ReportSummary): string {
  return t('watchlist.report.weekOf', {
    start: formatDate(entry.periodStart),
    end: formatDate(entry.periodEnd),
  })
}

const currentLabel = computed(() => {
  const current = props.history.find(entry => entry.id === props.selectedReportId)
    ?? props.history[0]
  if (!current) return t('watchlist.report.history')
  return labelFor(current)
})
</script>
