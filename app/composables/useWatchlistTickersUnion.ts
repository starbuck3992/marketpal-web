import type { WatchlistStock } from '~/types/api-models'

export function useWatchlistTickersUnion(watchlistIds: Ref<Set<string>>) {
  const { $api } = useNuxtApp()
  const auth = useAuthStore()

  const tickersByWatchlistId = ref<Record<string, string[]>>({})
  const isLoading = ref(false)
  const inFlightByWatchlistId = new Map<string, Promise<string[]>>()

  const tickersUnion = computed(() => {
    const unionOfTickers = new Set<string>()
    for (const watchlistId of watchlistIds.value) {
      const tickers = tickersByWatchlistId.value[watchlistId] ?? []
      for (const ticker of tickers) unionOfTickers.add(ticker)
    }
    return unionOfTickers
  })

  async function ensureSelectedTickersLoaded() {
    if (!auth.isAuthenticated) return
    const watchlistIdsToFetch = [...watchlistIds.value].filter(
      watchlistId => !(watchlistId in tickersByWatchlistId.value),
    )
    if (watchlistIdsToFetch.length === 0) return

    isLoading.value = true
    try {
      const fetchedEntries = await Promise.all(
        watchlistIdsToFetch.map(async watchlistId => {
          let inFlight = inFlightByWatchlistId.get(watchlistId)
          if (!inFlight) {
            // The endpoint returns full rows with user metadata — only the
            // tickers are needed for the union here.
            inFlight = $api<WatchlistStock[]>(`/watchlist/${watchlistId}/stocks`)
              .then(watchlistStocks => watchlistStocks.map(watchlistStock => watchlistStock.ticker))
              .catch(() => [] as string[])
              .finally(() => inFlightByWatchlistId.delete(watchlistId))
            inFlightByWatchlistId.set(watchlistId, inFlight)
          }
          const tickers = await inFlight
          return [watchlistId, tickers] as const
        }),
      )
      tickersByWatchlistId.value = {
        ...tickersByWatchlistId.value,
        ...Object.fromEntries(fetchedEntries),
      }
    } finally {
      isLoading.value = false
    }
  }

  return { tickersUnion, isLoading, ensureSelectedTickersLoaded }
}
