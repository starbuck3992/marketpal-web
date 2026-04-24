import type { StockDetail, HistoricalPrice } from '~/types/api-models'

export interface TickerQuote {
  ticker: string
  detail: StockDetail | null
  history: HistoricalPrice[]
  loading: boolean
}

const HISTORY_DAYS = 30

export function useWatchlistQuotes(tickers: Ref<string[]>) {
  const { $api } = useNuxtApp()
  const quotes = ref<Record<string, TickerQuote>>({})

  function toIsoDate(date: Date) {
    return date.toISOString().slice(0, 10)
  }

  async function fetchQuoteForTicker(ticker: string) {
    const existingQuote = quotes.value[ticker]
    if (existingQuote && !existingQuote.loading) return

    quotes.value = {
      ...quotes.value,
      [ticker]: { ticker, detail: null, history: [], loading: true },
    }

    const today = new Date()
    const historyStartDate = new Date(today)
    historyStartDate.setDate(today.getDate() - HISTORY_DAYS)

    const [detail, history] = await Promise.all([
      $api<StockDetail>(`/stocks/${ticker}`).catch(() => null),
      $api<HistoricalPrice[]>(`/stocks/${ticker}/historical-price`, {
        params: { from: toIsoDate(historyStartDate), to: toIsoDate(today) },
      }).catch(() => [] as HistoricalPrice[]),
    ])

    quotes.value = {
      ...quotes.value,
      [ticker]: { ticker, detail, history, loading: false },
    }
  }

  watch(tickers, (currentTickers) => {
    if (!import.meta.client) return
    const activeTickerSet = new Set(currentTickers)

    const preservedQuotes: Record<string, TickerQuote> = {}
    for (const [ticker, quote] of Object.entries(quotes.value)) {
      if (activeTickerSet.has(ticker)) preservedQuotes[ticker] = quote
    }
    quotes.value = preservedQuotes

    for (const ticker of currentTickers) {
      if (!quotes.value[ticker]) fetchQuoteForTicker(ticker)
    }
  }, { immediate: true, deep: true })

  return { quotes }
}
