<template>
  <section class="mt-8 rounded-xl border border-default bg-elevated/40 overflow-hidden">
    <header class="flex items-center justify-between gap-3 p-4 sm:px-5">
      <button
        type="button"
        class="flex items-center gap-2 min-w-0 cursor-pointer group"
        @click="toggleExpanded"
      >
        <UIcon
          name="i-lucide-chevron-down"
          class="size-5 text-muted transition-transform"
          :class="{ '-rotate-90': !isExpanded }"
        />
        <h2 class="text-base font-semibold text-highlighted group-hover:text-primary-500 transition-colors">
          {{ t('watchlist.report.title') }}
        </h2>
      </button>

      <div class="flex items-center gap-2 shrink-0">
        <WatchlistReportHistoryDropdown
          :history="report.history.value"
          :selected-report-id="report.selectedReportId.value"
          @select="handleSelectFromHistory"
        />
        <UButton
          v-if="showGenerateButton"
          icon="i-lucide-sparkles"
          color="primary"
          size="sm"
          class="cursor-pointer"
          :loading="report.generating.value"
          :disabled="!canClickGenerate"
          :title="generateButtonTitle"
          @click="handleGenerate"
        >
          <span class="hidden sm:inline">
            {{ report.generating.value
              ? t('watchlist.report.generating')
              : generateButtonLabel
            }}
          </span>
        </UButton>
      </div>
    </header>

    <div
      v-show="isExpanded"
      class="px-4 sm:px-5 pb-5"
    >
      <ErrorState
        v-if="report.error.value && !report.generating.value && !report.selectedReport.value"
        :retry="report.retry"
      />

      <WatchlistReportSkeleton
        v-else-if="isLoadingFirstLoad"
      />

      <WatchlistReportPlaceholder
        v-else-if="!report.selectedReport.value"
        :generating="report.generating.value"
        @generate="handleGenerate"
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
    </div>
  </section>
</template>

<script setup lang="ts">
const props = defineProps<{
  watchlistId: string
  tickers: string[]
}>()

const { t } = useI18n()
const { formatDate } = useFormatters()
const toast = useToast()

const watchlistIdRef = toRef(props, 'watchlistId')
const report = useWatchlistReport(watchlistIdRef)

const isExpanded = ref(false)

async function toggleExpanded() {
  isExpanded.value = !isExpanded.value
  if (isExpanded.value) await report.ensureLoaded()
}

watch(watchlistIdRef, () => {
  isExpanded.value = false
})

const isLoadingFirstLoad = computed(
  () => report.loadingHistory.value && !report.hasLoadedHistory.value,
)

const hasTickers = computed(() => props.tickers.length > 0)

const showGenerateButton = computed(() => hasTickers.value)

const canClickGenerate = computed(
  () => hasTickers.value
    && !report.generating.value
    && report.canGenerateThisWeek.value,
)

const generateButtonLabel = computed(() => {
  if (!report.canGenerateThisWeek.value && report.latestSummary.value) {
    return t('watchlist.report.alreadyGenerated')
  }
  return t('watchlist.report.generate')
})

const generateButtonTitle = computed(() => {
  if (!report.canGenerateThisWeek.value && report.latestSummary.value) {
    return t('watchlist.report.weekOf', {
      start: formatDate(report.latestSummary.value.periodStart),
      end: formatDate(report.latestSummary.value.periodEnd),
    })
  }
  return ''
})

async function handleGenerate() {
  if (!canClickGenerate.value) return
  if (!isExpanded.value) isExpanded.value = true
  try {
    await report.generate()
    toast.add({
      title: t('watchlist.report.toast.generated'),
      color: 'success',
      icon: 'i-lucide-sparkles',
    })
  } catch {
    toast.add({
      title: t('watchlist.report.errors.generic'),
      color: 'error',
      icon: 'i-lucide-alert-triangle',
    })
  }
}

async function handleSelectFromHistory(reportId: string) {
  await report.selectReport(reportId)
}
</script>
