<template>
  <ErrorState
    v-if="report.error.value && !report.generating.value && !report.selectedReport.value"
    :retry="report.retry"
  />

  <WatchlistReportSkeleton v-else-if="isLoadingFirstLoad" />

  <WatchlistReportPlaceholder
    v-else-if="!report.selectedReport.value"
    :generating="report.generating.value"
    @generate="emit('generate')"
  />

  <WatchlistReportSkeleton
    v-else-if="report.generating.value || report.loadingReport.value"
  />

  <div
    v-else
    class="space-y-4"
  >
    <WatchlistReportSummary
      v-if="report.selectedReport.value?.summary"
      :summary="report.selectedReport.value.summary"
    />

    <WatchlistReportStubState
      v-if="report.isStubReport.value"
      :summary="null"
    />

    <div
      v-else-if="report.significantStocks.value.length > 0"
      class="space-y-3"
    >
      <h3 class="text-xs font-semibold text-muted uppercase tracking-wider px-1">
        {{ t('watchlist.report.stocks') }}
      </h3>
      <WatchlistReportStockCard
        v-for="entry in report.significantStocks.value"
        :key="entry.item.ticker"
        :item="entry.item"
        :metadata="entry.metadata"
      />
    </div>

    <WatchlistReportQuietList
      v-if="!report.isStubReport.value && report.quietStocks.value.length > 0"
      :stocks="report.quietStocks.value"
    />
  </div>
</template>

<script setup lang="ts">
import type { WatchlistReportInstance } from '~/composables/useWatchlistReport'

const props = defineProps<{
  report: WatchlistReportInstance
}>()

const emit = defineEmits<{
  generate: []
}>()

const { t } = useI18n()

const isLoadingFirstLoad = computed(
  () => props.report.loadingHistory.value && !props.report.hasLoadedHistory.value,
)
</script>
