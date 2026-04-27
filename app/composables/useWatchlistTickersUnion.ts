export function useWatchlistTickersUnion(watchlistIds: Ref<Set<string>>) {
  const { $api } = useNuxtApp()
  const auth = useAuthStore()

  const tickersByWatchlistId = ref<Record<string, string[]>>({})
  const isLoading = ref(false)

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
      const freshTickersByWatchlistId: Record<string, string[]> = { ...tickersByWatchlistId.value }
      await Promise.all(
        watchlistIdsToFetch.map(async (watchlistId) => {
          const tickers = await $api<string[]>(
            `/watchlist/${watchlistId}/stocks`,
          ).catch(() => [] as string[])
          freshTickersByWatchlistId[watchlistId] = tickers
        }),
      )
      tickersByWatchlistId.value = freshTickersByWatchlistId
    } finally {
      isLoading.value = false
    }
  }

  watch(
    watchlistIds,
    () => {
      if (import.meta.client) ensureSelectedTickersLoaded()
    },
    { deep: true, immediate: true },
  )

  return { tickersUnion, isLoading, ensureSelectedTickersLoaded }
}
