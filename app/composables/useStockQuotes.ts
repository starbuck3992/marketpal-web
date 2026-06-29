import type { StockSummary } from '~/types/api-models'

export interface TickerQuote {
  ticker: string
  summary: StockSummary | null
  loading: boolean
}

// Batched stock summaries (price / change / market cap …) for a reactive set
// of tickers. Source-agnostic and keyed purely by ticker — shared by the
// watchlist and portfolio tables. One batch call per ticker-set change,
// fetching only the tickers not cached yet and pruning the removed ones.
export function useStockQuotes(tickers: Ref<string[]>) {
  const { $api } = useNuxtApp()
  const quotes = ref<Record<string, TickerQuote>>({})

  async function fetchQuotesForTickers(tickersToFetch: string[]) {
    if (tickersToFetch.length === 0) return

    const placeholderEntries = tickersToFetch.map(ticker => [
      ticker,
      { ticker, summary: null, loading: true } as TickerQuote,
    ] as const)
    quotes.value = { ...quotes.value, ...Object.fromEntries(placeholderEntries) }

    const summaries = await $api<StockSummary[]>('/stocks', {
      query: { tickers: tickersToFetch.join(',') },
    }).catch(() => [] as StockSummary[])

    const summaryByTicker = new Map(summaries.map(summary => [summary.ticker, summary]))
    const resolvedEntries = tickersToFetch.map(ticker => [
      ticker,
      { ticker, summary: summaryByTicker.get(ticker) ?? null, loading: false } as TickerQuote,
    ] as const)
    quotes.value = { ...quotes.value, ...Object.fromEntries(resolvedEntries) }
  }

  watch(tickers, currentTickers => {
    if (!import.meta.client) return
    const activeTickerSet = new Set(currentTickers)

    const preservedQuotes: Record<string, TickerQuote> = {}
    for (const [ticker, quote] of Object.entries(quotes.value)) {
      if (activeTickerSet.has(ticker)) preservedQuotes[ticker] = quote
    }
    quotes.value = preservedQuotes

    const tickersMissingQuote = currentTickers.filter(ticker => !quotes.value[ticker])
    if (tickersMissingQuote.length > 0) fetchQuotesForTickers(tickersMissingQuote)
  }, { immediate: true, deep: true })

  return { quotes }
}
