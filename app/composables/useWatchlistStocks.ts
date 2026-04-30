import type {
  AddStocksToWatchlistResponse,
  RemoveStocksFromWatchlistResponse,
} from '~/types/api-models'

export function useWatchlistStocks(watchlistId: Ref<string | null>) {
  const { $api } = useNuxtApp()
  const auth = useAuthStore()

  const tickers = ref<string[]>([])
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const error = ref<unknown>(null)

  async function fetchTickers() {
    if (!auth.isAuthenticated || !watchlistId.value) {
      tickers.value = []
      status.value = 'idle'
      return
    }
    status.value = 'pending'
    error.value = null
    try {
      tickers.value = await $api<string[]>(`/watchlist/${watchlistId.value}/stocks`)
      status.value = 'success'
    } catch (caughtError) {
      error.value = caughtError
      status.value = 'error'
      tickers.value = []
    }
  }

  async function addTickers(tickersToAdd: string[]) {
    if (!watchlistId.value || tickersToAdd.length === 0) return null
    const response = await $api<AddStocksToWatchlistResponse>(
      `/watchlist/${watchlistId.value}/stocks`,
      { method: 'POST', body: { tickers: tickersToAdd } },
    )
    await fetchTickers()
    return response
  }

  async function removeTickers(tickersToRemove: string[]) {
    if (!watchlistId.value || tickersToRemove.length === 0) return null
    const response = await $api<RemoveStocksFromWatchlistResponse>(
      `/watchlist/${watchlistId.value}/stocks`,
      { method: 'DELETE', body: { tickers: tickersToRemove } },
    )
    await fetchTickers()
    return response
  }

  watch(watchlistId, () => fetchTickers(), { immediate: true })

  return { tickers, status, error, fetchTickers, addTickers, removeTickers }
}
