<template>
  <div class="space-y-4 relative">
    <!-- Demo header: badge + explanatory note. The Generate CTA lives in the
         parent Actions bar to avoid duplicating the primary action. -->
    <div class="flex items-center gap-2 flex-wrap">
      <UBadge color="warning" variant="subtle" icon="i-lucide-sparkles">
        {{ t('watchlist.report.placeholder.demoBadge') }}
      </UBadge>
      <p class="text-xs text-dimmed">
        {{ t('watchlist.report.placeholder.demoNote') }}
      </p>
    </div>

    <!-- Fake report content rendered through the real components so the user
         sees an authentic preview of the upcoming output. The wrapper applies
         a subtle visual mute so it does not feel like a real, fresh report. -->
    <div class="space-y-4 opacity-95">
      <WatchlistReportSummary :summary="demoReport.summary" />

      <div class="space-y-3">
        <h3
          class="text-xs font-semibold text-muted uppercase tracking-wider px-1"
        >
          {{ t('watchlist.report.stocks') }}
        </h3>
        <WatchlistReportStockCard
          v-for="entry in demoReport.stocks"
          :key="entry.item.ticker"
          :item="entry.item"
          :metadata="entry.metadata"
          disable-navigation
        />
      </div>

      <WatchlistReportQuietList
        :stocks="demoReport.quietStocks"
        disable-navigation
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StockReportItem, StockSummary } from '~/types/api-models'

const { t } = useI18n()

// Hardcoded demo report used when the watchlist has no real reports yet.
// Reuses the production rendering components so the user sees an authentic
// preview of what they will receive after clicking Generate.
function buildMetadata(ticker: string, name: string): StockSummary {
  return {
    id: `demo-${ticker.toLowerCase()}`,
    ticker,
    name,
    exchange: 'DEMO',
    sector: 'Demo',
    currency: 'USD',
    logoUrl: null,
    price: null,
    change: null,
    changePct: null,
    marketCap: null,
  }
}

const demoReport = computed(() => {
  const bullishStock: StockReportItem = {
    ticker: 'DEMO',
    priceChangePct: 4.8,
    headline: t('watchlist.report.placeholder.demo.stockBullish.headline'),
    drivers: [
      t('watchlist.report.placeholder.demo.stockBullish.driver1'),
      t('watchlist.report.placeholder.demo.stockBullish.driver2'),
    ],
    outlook: 'Bullish',
    watchPoints: [t('watchlist.report.placeholder.demo.stockBullish.watch')],
    positioningNote: t('watchlist.report.placeholder.demo.stockBullish.positioning'),
  }

  const bearishStock: StockReportItem = {
    ticker: 'ACME',
    priceChangePct: -3.2,
    headline: t('watchlist.report.placeholder.demo.stockBearish.headline'),
    drivers: [
      t('watchlist.report.placeholder.demo.stockBearish.driver1'),
      t('watchlist.report.placeholder.demo.stockBearish.driver2'),
    ],
    outlook: 'Bearish',
    watchPoints: [t('watchlist.report.placeholder.demo.stockBearish.watch')],
    // Deliberately null — the demo also shows a card without the "For you" block.
    positioningNote: null,
  }

  return {
    summary: t('watchlist.report.placeholder.demo.summary'),
    stocks: [
      {
        item: bullishStock,
        metadata: buildMetadata(
          'DEMO',
          t('watchlist.report.placeholder.demo.stockBullish.name'),
        ),
      },
      {
        item: bearishStock,
        metadata: buildMetadata(
          'ACME',
          t('watchlist.report.placeholder.demo.stockBearish.name'),
        ),
      },
    ],
    quietStocks: [
      { ticker: 'QUIET', metadata: null },
      { ticker: 'SLEEP', metadata: null },
    ],
  }
})
</script>
