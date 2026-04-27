import type { StockDetail } from '~/types/api-models'

export interface TickerQuote {
  ticker: string
  detail: StockDetail | null
  loading: boolean
}

export function useWatchlistQuotes(tickers: Ref<string[]>) {
  const { $api } = useNuxtApp()
  const quotes = ref<Record<string, TickerQuote>>({})

  async function fetchQuoteForTicker(ticker: string) {
    const existingQuote = quotes.value[ticker]
    if (existingQuote && !existingQuote.loading) return

    quotes.value = {
      ...quotes.value,
      [ticker]: { ticker, detail: null, loading: true },
    }

    const detail = await $api<StockDetail>(`/stocks/${ticker}`).catch(() => null)

    quotes.value = {
      ...quotes.value,
      [ticker]: { ticker, detail, loading: false },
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
