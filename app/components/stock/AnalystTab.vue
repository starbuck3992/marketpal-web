<template>
  <TabSkeleton v-if="!hasLoaded && (incomeStatus === 'idle' || incomeStatus === 'pending')" />
  <ErrorState
    v-else-if="incomeError || priceTarget.error.value || rating.error.value"
    :retry="() => { incomeRefresh(); priceTarget.refresh(); rating.refresh() }"
  />
  <div
    v-else
    class="space-y-4 pt-4"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <ScrollPills>
        <ViewToggle
          v-model="period"
          :items="periodItems"
        />
      </ScrollPills>
    </div>

    <div
      v-if="incomeStatus === 'pending'"
      class="flex items-center justify-center py-16"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="size-5 animate-spin text-dimmed"
      />
    </div>
    <template v-else>
      <div
        v-if="priceTarget.data.value || rating.data.value"
        class="grid grid-cols-1 sm:grid-cols-2 gap-4"
      >
        <div
          v-if="priceTarget.data.value && priceTargetGauge"
          class="bg-elevated rounded-xl p-5"
        >
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-medium text-muted">
              {{ t('stockDetail.analyst.priceTarget') }}
            </h3>
            <span
              v-if="priceTargetGauge.upside != null"
              class="text-xs font-semibold tabular-nums"
              :class="priceTargetGauge.upside >= 0
                ? 'text-success-600 dark:text-success-400'
                : 'text-error-600 dark:text-error-400'"
            >
              {{ formatPct(priceTargetGauge.upside) }}
              {{ priceTargetGauge.upside >= 0 ? t('stockDetail.analyst.upside') : t('stockDetail.analyst.downside') }}
            </span>
          </div>

          <div class="flex items-baseline gap-2 mb-5">
            <span class="text-2xl font-bold text-highlighted tabular-nums">
              {{ formatPrice(priceTargetGauge.consensus, props.stockCurrency) }}
            </span>
            <span class="text-xs text-dimmed">{{ t('stockDetail.analyst.consensus') }}</span>
          </div>

          <div class="relative h-2.5 bg-muted rounded-full mb-2">
            <div
              class="absolute h-full rounded-full bg-primary-200 dark:bg-primary-800/40"
              :style="{
                left: `${priceTargetGauge.lowPosition}%`,
                width: `${priceTargetGauge.highPosition - priceTargetGauge.lowPosition}%`,
              }"
            />
            <div
              class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 size-3 rotate-45 rounded-[1px] bg-primary-500 dark:bg-primary-400"
              :style="{ left: `${priceTargetGauge.consensusPosition}%` }"
            />
            <div
              class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 size-3.5 rounded-full border-2 border-highlighted bg-[var(--ui-bg)]"
              :style="{ left: `${priceTargetGauge.currentPricePosition}%` }"
            />
          </div>

          <div class="flex items-center justify-between text-[11px] tabular-nums mt-1">
            <span class="text-error-600 dark:text-error-400">
              {{ formatPrice(priceTargetGauge.low, props.stockCurrency) }}
            </span>
            <span class="text-dimmed">
              {{ t('stockDetail.analyst.current') }}: {{ formatPrice(props.stockPrice, props.stockCurrency) }}
            </span>
            <span class="text-success-600 dark:text-success-400">
              {{ formatPrice(priceTargetGauge.high, props.stockCurrency) }}
            </span>
          </div>
        </div>

        <div
          v-if="rating.data.value"
          class="bg-elevated rounded-xl p-5"
        >
          <h3 class="text-sm font-medium text-muted mb-4">
            {{ t('stockDetail.analyst.ratings') }}
          </h3>
          <div
            v-if="rating.data.value.consensus"
            class="mb-3"
          >
            <span
              class="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold"
              :class="consensusBadgeClass"
            >
              {{ rating.data.value.consensus }}
            </span>
          </div>
          <div class="space-y-2">
            <div
              v-for="r in ratingBars"
              :key="r.key"
              class="flex items-center gap-2"
            >
              <span class="text-xs text-dimmed w-20 shrink-0">{{ r.label }}</span>
              <div class="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                <div
                  class="h-full rounded-full transition-all duration-300"
                  :class="r.barColor"
                  :style="{ width: `${r.pct}%` }"
                />
              </div>
              <span class="text-xs text-toned tabular-nums w-6 text-right">{{ r.count }}</span>
            </div>
          </div>
          <p class="text-xs text-dimmed mt-3">
            {{ t('stockDetail.analyst.totalRatings') }}: {{ rating.totalRatings.value }}
          </p>
        </div>
      </div>

      <div v-if="estimateChartData.length">
        <h3 class="text-sm font-medium text-muted mb-3">
          {{ t('stockDetail.analyst.estimates') }}
        </h3>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div
            v-for="m in estimateMetrics"
            :key="m.key"
            class="bg-elevated rounded-xl p-5"
          >
            <h3 class="text-sm font-medium text-muted mb-3">
              {{ m.label }}
            </h3>
            <DeferredChart
              :option="estimateOptionsMap.get(m.key)!"
              height="300px"
            />
          </div>
        </div>
      </div>

      <EmptyState
        v-if="!hasAnyData"
        icon="i-lucide-trending-up"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types'

const props = defineProps<{ symbol: string, stockCurrency: string, stockPrice: number | null }>()
const { finance } = useAppConfig()
const period = ref<FinancialPeriod>(finance.defaultPeriod)
const periodItems = usePeriodItems()

const symbolRef = toRef(props, 'symbol')
const periodRef = period

const {
  error: incomeError,
  status: incomeStatus,
  refresh: incomeRefresh,
  chartData,
} = useIncomeData(symbolRef, periodRef)
const hasLoaded = useHasLoaded(incomeStatus)

const { formatPrice, formatPct } = useFormatters()
const { t } = useI18n()

const { sorted: estimateChartData } = useAnalystEstimates(symbolRef, periodRef)

const priceTarget = usePriceTarget(symbolRef)
const rating = useAnalystRating(symbolRef)

const {
  priceTargetGauge,
  ratingBars,
  consensusBadgeClass,
  estimateMetrics,
  estimateOptionsMap,
} = useAnalystView({
  stockPrice: () => props.stockPrice,
  stockCurrency: () => props.stockCurrency,
  priceTargetData: () => priceTarget.data.value,
  ratingData: () => rating.data.value,
  totalRatings: () => rating.totalRatings.value,
  chartData,
  sortedEstimates: estimateChartData,
})

const hasAnyData = computed(() => {
  return estimateChartData.value.length > 0
    || priceTarget.data.value != null
    || rating.data.value != null
})
</script>
