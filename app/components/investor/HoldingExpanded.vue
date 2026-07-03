<template>
  <div class="p-3 sm:p-4">
    <div
      v-if="status === 'pending'"
      class="py-8 flex justify-center"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="size-5 animate-spin text-dimmed"
      />
    </div>
    <ErrorState
      v-else-if="status === 'error'"
      :retry="refresh"
    />

    <div
      v-else-if="detail"
      class="flex flex-col lg:flex-row gap-4"
    >
      <!-- Left: price chart + key stats -->
      <div class="min-w-0 flex-1 space-y-3">
        <!-- The row above the accordion already shows the stock identity —
             here just the current price (+ 52-week range) and the way through
             to the stock page. -->
        <div class="flex items-center justify-between gap-2">
          <div class="leading-tight">
            <span class="text-sm font-semibold text-highlighted tabular-nums">
              {{ formatPrice(detail.stock.price, detail.stock.currency) }}
            </span>
            <p
              v-if="yearLow != null && yearHigh != null"
              class="text-[11px] text-dimmed tabular-nums"
            >
              {{ $t('investors.holding.yearRange', {
                low: formatPrice(yearLow, detail.stock.currency),
                high: formatPrice(yearHigh, detail.stock.currency),
              }) }}
            </p>
          </div>
          <NuxtLink
            :to="`/stocks/${detail.stock.ticker}`"
            class="group inline-flex items-center gap-1 text-xs font-medium text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 cursor-pointer shrink-0"
          >
            {{ $t('investors.holding.openStock') }}
            <UIcon
              name="i-lucide-arrow-right"
              class="size-3.5 transition-transform group-hover:translate-x-0.5"
            />
          </NuxtLink>
        </div>

        <InvestorHoldingPriceChart
          v-if="prices.length"
          :prices="prices"
          :transactions="detail.transactions"
          :currency="detail.stock.currency"
        />
        <p
          v-else
          class="text-xs text-dimmed py-6 text-center"
        >
          {{ $t('investors.holding.noPrice') }}
        </p>

        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div class="rounded-lg bg-default px-3 py-2">
            <StockStatItem :label="$t('investors.holding.totalReturn')">
              <InvestorChangePill :value="detail.totalReturnPct" />
            </StockStatItem>
          </div>
          <div class="rounded-lg bg-default px-3 py-2">
            <StockStatItem
              :label="$t('investors.holding.unrealized')"
              :value="formatCompact(detail.unrealizedGainUsd, 'USD')"
            />
          </div>
          <div class="rounded-lg bg-default px-3 py-2">
            <StockStatItem
              :label="$t('investors.holding.ownership')"
              :value="formatPercent(detail.current.ownershipPct, 2)"
            />
          </div>
          <div class="rounded-lg bg-default px-3 py-2">
            <StockStatItem
              :label="$t('investors.holding.held')"
              :value="heldLabel"
            />
          </div>
        </div>
      </div>

      <!-- Right: latest trades — vertical, scrollable list -->
      <div class="lg:w-80 xl:w-96 shrink-0">
        <p class="text-[10px] font-medium text-dimmed uppercase tracking-wider mb-1.5">
          {{ $t('investors.holding.activity') }}
        </p>
        <div class="rounded-lg border border-default overflow-hidden">
          <div class="flex items-center gap-2 px-3 py-1.5 border-b border-default bg-elevated text-[10px] font-medium text-dimmed uppercase tracking-wider">
            <span class="w-16 shrink-0">{{ $t('investors.holding.txQuarter') }}</span>
            <span class="flex-1">{{ $t('investors.columns.activity') }}</span>
            <span class="shrink-0">{{ $t('investors.holding.shareChange') }}</span>
          </div>
          <div class="divide-y divide-default max-h-64 lg:max-h-80 overflow-y-auto">
            <div
              v-for="tx in detail.transactions"
              :key="`${tx.year}-${tx.quarter}`"
              class="px-3 py-2 text-xs"
            >
              <div class="flex items-center gap-2">
                <span class="font-medium text-highlighted tabular-nums w-16 shrink-0">
                  Q{{ tx.quarter }} {{ tx.year }}
                </span>
                <div class="flex-1 min-w-0">
                  <InvestorActivityLabel
                    :action="tx.action"
                    :shares="tx.shares"
                    :shares-delta="tx.sharesDelta"
                  />
                </div>
                <span
                  v-if="tx.sharesDelta != null && tx.sharesDelta !== 0"
                  class="tabular-nums shrink-0"
                  :class="tx.sharesDelta > 0 ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400'"
                >
                  {{ tx.sharesDelta > 0 ? '+' : '' }}{{ formatInteger(tx.sharesDelta) }}
                </span>
              </div>

              <!-- Estimated trade economics (≈ from quarter-end reported value) -->
              <div
                v-if="txStats(tx)"
                class="flex items-center justify-between gap-2 mt-1 sm:pl-18 text-[11px]"
              >
                <span class="text-dimmed tabular-nums truncate">
                  {{ $t('investors.holding.txDetail', {
                    price: formatPrice(txStats(tx)!.priceThen, detail.stock.currency),
                    value: formatCompact(txStats(tx)!.tradeValue, 'USD'),
                  }) }}
                </span>
                <span
                  v-if="txStats(tx)!.pnl != null"
                  class="tabular-nums whitespace-nowrap shrink-0"
                  :class="txStats(tx)!.pnl! >= 0
                    ? 'text-success-600 dark:text-success-400'
                    : 'text-error-600 dark:text-error-400'"
                  :title="$t('investors.holding.vsTodayHint')"
                >
                  {{ txStats(tx)!.pnl! >= 0 ? '+' : '−' }}{{ formatCompact(Math.abs(txStats(tx)!.pnl!), 'USD') }}
                  ({{ formatPct(txStats(tx)!.pnlPct) }})
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  slug: string
  ticker: string
  // 52-week range from the holdings row (quote-sourced; null until imported).
  yearLow?: number | null
  yearHigh?: number | null
}>()

const { t } = useI18n()
const { formatPrice, formatCompact, formatInteger, formatPercent, formatPct, formatRatio }
  = useFormatters()

const slugRef = toRef(props, 'slug')
const tickerRef = toRef(props, 'ticker')

const { detail, status, refresh } = useInvestorHolding(slugRef, tickerRef)

// Holding period in quarters → "Nq" or "N.Ny", with the first-bought quarter
// appended when available.
const heldLabel = computed(() => {
  const current = detail.value?.current
  const q = current?.holdingPeriodQuarters
  if (q == null) return '--'
  const base = q >= 4
    ? t('investors.detail.yearsShort', { count: formatRatio(q / 4, 1) })
    : t('investors.detail.quartersShort', { count: q })
  return current?.firstAddedQuarter ? `${base} · ${current.firstAddedQuarter}` : base
})

// Per-trade economics. True realized P&L needs the cost basis of the exact
// shares sold (not in 13F data), so: priceThen = the BE's split-exact
// quarter-end price (reportedPrice) when available, else ≈ valueUsd/shares;
// tradeValue ≈ |Δshares|×price; pnl = (currentPrice − priceThen) × Δshares —
// i.e. the money this trade gained/lost vs. doing nothing (buys: gain on the
// added shares; sells: positive when the sale dodged a drop, negative when it
// missed gains).
function txStats(tx: {
  shares: number
  sharesDelta: number | null
  valueUsd: number
  reportedPrice: number | null
}) {
  const delta = tx.sharesDelta
  if (delta == null || delta === 0) return null

  const priceThen = tx.reportedPrice
    ?? (tx.shares > 0 && tx.valueUsd > 0 ? tx.valueUsd / tx.shares : null)
  if (priceThen == null) return null

  const tradeValue = Math.abs(delta) * priceThen
  const current = detail.value?.stock.price ?? null
  const pnl = current != null ? (current - priceThen) * delta : null
  const pnlPct = pnl != null && tradeValue > 0 ? (pnl / tradeValue) * 100 : null

  return { priceThen, tradeValue, pnl, pnlPct }
}

// Price window: from the earliest reported quarter to today.
const from = computed(() => {
  const years = detail.value?.transactions.map(tx => tx.year) ?? []
  if (!years.length) return ''
  return `${Math.min(...years)}-01-01`
})
const to = computed(() => {
  if (!detail.value) return ''
  return new Date().toISOString().slice(0, 10)
})

const { sorted: prices } = useHistoricalPrice(tickerRef, from, to)
</script>
