<template>
  <div ref="rootRef">
    <!-- Chart-shaped skeleton (bars) so the loading reads as a chart, not a slab -->
    <div
      v-if="priceStatus === 'pending' || priceStatus === 'idle'"
      class="h-[240px] rounded-xl bg-elevated px-4 pb-6 pt-4 flex items-end gap-1.5"
    >
      <div
        v-for="(barHeight, index) in SKELETON_BARS"
        :key="index"
        class="skeleton-loader flex-1 rounded-t"
        :style="{ height: `${barHeight}%` }"
      />
    </div>
    <DeferredChart
      v-else-if="priceData.length"
      :option="chartOption"
      height="240px"
      class="animate-fade-in"
    />
    <div
      v-else
      class="h-[240px] flex items-center justify-center text-sm text-muted text-center"
    >
      {{ $t('dashboard.insider.detail.chartUnavailable') }}
    </div>
  </div>
</template>

<script setup lang="ts">
import { DateTime } from 'luxon'
import { useElementVisibility } from '@vueuse/core'
import type { DashboardInsider, InsiderTrade } from '~/types/api-models'

// Mini price chart for one insider trade — price line over a window around the
// transaction, with the trade marked. Reuses the full stock-detail chart
// builder (useInsiderChart) fed with this single row + windowed price history.
// Fetches lazily once the card is in the viewport, through a shared per-ticker
// cache so repeated/clustered trades of the same ticker reuse a single call.
const props = defineProps<{
  ticker: string
  trade: DashboardInsider
}>()

const WINDOW_DAYS_BEFORE = 90
const WINDOW_DAYS_AFTER = 30

// Fixed bar heights (%) for the loading skeleton — a gently rising silhouette
// that reads as a chart rather than a plain slab.
const SKELETON_BARS = [38, 52, 45, 60, 55, 68, 62, 74, 70, 82, 78, 88, 84, 92, 96]

const currency = ref('USD') // insider DTO carries no currency; prices are USD

const rootRef = ref<HTMLElement | null>(null)
const visible = useElementVisibility(rootRef)

const priceCache = useInsiderPriceCache()

// Always-valid display window around this trade. Computed from the transaction
// date (never gated by visibility) so the fetch can never fire with empty
// from/to — the 400 that produced.
const windowFrom = computed(() =>
  DateTime.fromISO(props.trade.transactionDate)
    .minus({ days: WINDOW_DAYS_BEFORE })
    .toISODate() ?? '',
)
const windowTo = computed(() => {
  const after = DateTime.fromISO(props.trade.transactionDate).plus({ days: WINDOW_DAYS_AFTER })
  return DateTime.min(DateTime.now(), after).toISODate() ?? ''
})

function toDateKey(raw: string) {
  return DateTime.fromISO(raw).toISODate() ?? raw
}

// This chart's slice of the per-ticker cached series — focused on the trade.
const priceData = computed(() =>
  priceCache.pointsFor(props.ticker).filter(
    point => point.date >= windowFrom.value && point.date <= windowTo.value,
  ),
)

// Loading state derived per-chart from whether THIS window already has points —
// not from the shared per-ticker status. A range-widening refetch (triggered by
// another card of the same ticker) must not flash an already-rendered chart back
// to a skeleton.
const priceStatus = computed(() =>
  priceData.value.length ? 'success' : priceCache.statusFor(props.ticker),
)

// Close price on (or the last available before) a given date — used to place
// the trade marker on the price line.
function resolveClose(dateStr: string): number | null {
  const target = toDateKey(dateStr)
  let resolved: number | null = null
  for (const point of priceData.value) {
    if (point.date <= target) resolved = point.price
    else break
  }
  return resolved ?? priceData.value[0]?.price ?? null
}

// Warm the shared per-ticker cache lazily, once the card scrolls into view.
watch(
  visible,
  isVisible => {
    if (isVisible) priceCache.ensureRange(props.ticker, props.trade.transactionDate)
  },
  { immediate: true },
)

// useInsiderChart expects InsiderTrade[]; DashboardInsider carries every field
// its tooltip reads (reportingName, transactionCategory, price, …).
const filtered = computed(() => [props.trade] as unknown as InsiderTrade[])

const { chartOption } = useInsiderChart({
  filtered,
  priceData,
  toDateKey,
  resolveClose,
  currency,
})
</script>
