import type { StockSummary } from '~/types/api-models'

// Batch-resolves real stock logos by ticker via the /stocks?tickers= endpoint
// and caches them in a shared keyed map. Used for tickers that don't carry a
// logoUrl of their own — e.g. 13F portfolio positions, whose PositionDto has a
// symbol but no logo. Mirrors the batching in useWatchlistQuotes.
export function useStockLogos() {
  const { $api } = useNuxtApp()

  const logoByTicker = useState<Record<string, string | null>>(
    'stock-logos',
    () => ({}),
  )

  // Fetch only tickers we haven't resolved yet. A present null value means
  // "looked up, no logo" so we don't refetch it.
  async function ensureLogos(tickers: (string | null)[]) {
    const missing = [
      ...new Set(
        tickers.filter(
          (ticker): ticker is string =>
            !!ticker && !(ticker in logoByTicker.value),
        ),
      ),
    ]
    if (missing.length === 0) return

    const summaries = await $api<StockSummary[]>('/stocks', {
      query: { tickers: missing.join(',') },
    }).catch(() => [] as StockSummary[])

    const summaryByTicker = new Map(
      summaries.map(summary => [summary.ticker, summary]),
    )
    const next = { ...logoByTicker.value }
    for (const ticker of missing) {
      next[ticker] = summaryByTicker.get(ticker)?.logoUrl ?? null
    }
    logoByTicker.value = next
  }

  function logoFor(ticker: string | null): string | null {
    return ticker ? (logoByTicker.value[ticker] ?? null) : null
  }

  return { logoByTicker, ensureLogos, logoFor }
}
