import type {
  AddStocksToWatchlistResponse,
  RemoveStocksFromWatchlistResponse,
  UpdateWatchlistStockRequest,
  WatchlistStock,
} from '~/types/api-models'

export function useWatchlistStocks(watchlistId: Ref<string | null>) {
  const { $api } = useNuxtApp()
  const auth = useAuthStore()

  const stocks = ref<WatchlistStock[]>([])
  // Derived ticker list kept for consumers that only care about tickers
  // (quotes batching, AddStockDialog existing-tickers, report hasTickers).
  const tickers = computed(() => stocks.value.map(stock => stock.ticker))
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const error = ref<unknown>(null)

  async function fetchStocks() {
    if (!auth.isAuthenticated || !watchlistId.value) {
      stocks.value = []
      status.value = 'idle'
      return
    }
    status.value = 'pending'
    error.value = null
    try {
      stocks.value = await $api<WatchlistStock[]>(`/watchlist/${watchlistId.value}/stocks`)
      status.value = 'success'
    } catch (caughtError) {
      error.value = caughtError
      status.value = 'error'
      stocks.value = []
    }
  }

  async function addTickers(tickersToAdd: string[]) {
    if (!watchlistId.value || tickersToAdd.length === 0) return null
    const response = await $api<AddStocksToWatchlistResponse>(
      `/watchlist/${watchlistId.value}/stocks`,
      { method: 'POST', body: { tickers: tickersToAdd } },
    )
    await fetchStocks()
    return response
  }

  async function removeTickers(tickersToRemove: string[]) {
    if (!watchlistId.value || tickersToRemove.length === 0) return null
    const response = await $api<RemoveStocksFromWatchlistResponse>(
      `/watchlist/${watchlistId.value}/stocks`,
      { method: 'DELETE', body: { tickers: tickersToRemove } },
    )
    await fetchStocks()
    return response
  }

  // Full replace of the user-entered metadata on a single stock. `stockId` is
  // the Stock entity GUID (StockSummary.id), not the ticker. The PUT response
  // is the source of truth (the BE e.g. trims the note), so the local row is
  // patched from it instead of from the request.
  async function updateStock(stockId: string, request: UpdateWatchlistStockRequest) {
    if (!watchlistId.value) throw new Error('No watchlist selected.')
    const updatedStock = await $api<WatchlistStock>(
      `/watchlist/${watchlistId.value}/stocks/${stockId}`,
      { method: 'PUT', body: request },
    )
    const rowIndex = stocks.value.findIndex(stock => stock.ticker === updatedStock.ticker)
    if (rowIndex !== -1) stocks.value.splice(rowIndex, 1, updatedStock)
    return updatedStock
  }

  watch(watchlistId, () => fetchStocks(), { immediate: true })

  return { stocks, tickers, status, error, fetchStocks, addTickers, removeTickers, updateStock }
}
