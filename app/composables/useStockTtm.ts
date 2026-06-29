import type { TtmMetrics, TtmMetricsBatchItem } from '~/types/api-models'
import { TTM_PROPERTIES } from '~/config/ttmMetrics'

// Batched trailing-twelve-month metrics for a reactive set of tickers.
// Source-agnostic (keyed by ticker) — shared by the watchlist and portfolio
// tables. Mirrors useStockQuotes: one batch call per ticker-set change,
// fetching only the tickers not cached yet and pruning the removed ones.
export function useStockTtm(tickers: Ref<string[]>) {
  const { $api } = useNuxtApp()

  // A present key with a null value means "fetched, no TTM data" — those
  // cells render as '--' and are never refetched in a loop.
  const ttmByTicker = ref<Record<string, TtmMetrics | null>>({})
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')

  async function fetchTtmForTickers(tickersToFetch: string[]) {
    if (tickersToFetch.length === 0) return

    status.value = 'pending'
    // The BE binds string[] query params from comma-separated values via a
    // global CommaSeparatedArrayModelBinder, mirroring /stocks?tickers=.
    const batchItems = await $api<TtmMetricsBatchItem[]>('/financials/ttm', {
      query: {
        tickers: tickersToFetch.join(','),
        properties: TTM_PROPERTIES.join(','),
      },
    }).catch(() => null)

    if (batchItems === null) {
      // Keys stay absent on failure, so the next ticker-set change retries.
      status.value = 'error'
      return
    }

    const dataByTicker = new Map(batchItems.map(batchItem => [batchItem.ticker, batchItem.data]))
    // Tickers omitted from the response (unknown to the BE) resolve to null
    // so their cells show '--' without triggering a refetch loop.
    const resolvedEntries = tickersToFetch.map(
      ticker => [ticker, dataByTicker.get(ticker) ?? null] as const,
    )
    ttmByTicker.value = { ...ttmByTicker.value, ...Object.fromEntries(resolvedEntries) }
    status.value = 'success'
  }

  watch(tickers, currentTickers => {
    if (!import.meta.client) return
    const activeTickerSet = new Set(currentTickers)

    const preservedTtm: Record<string, TtmMetrics | null> = {}
    for (const [ticker, ttmData] of Object.entries(ttmByTicker.value)) {
      if (activeTickerSet.has(ticker)) preservedTtm[ticker] = ttmData
    }
    ttmByTicker.value = preservedTtm

    const tickersMissingTtm = currentTickers.filter(ticker => !(ticker in ttmByTicker.value))
    if (tickersMissingTtm.length > 0) fetchTtmForTickers(tickersMissingTtm)
  }, { immediate: true, deep: true })

  return { ttmByTicker, status }
}
