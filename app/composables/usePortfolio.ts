import type {
  AddStocksToPortfolioResponse,
  PortfolioHolding,
  RemoveStocksFromPortfolioResponse,
} from '~/types/api-models'

// The portfolio is a single implicit set of tickers per user (no names / no
// per-stock metadata). Mirrors useWatchlistStocks but simpler — there is no
// watchlistId and no updateStock. State is shared via useState so the page and
// any future inline displays stay in sync.
export function usePortfolio() {
  const { $api } = useNuxtApp()
  const auth = useAuthStore()

  const holdings = useState<PortfolioHolding[]>('portfolio-holdings', () => [])
  // Derived ticker list for the quotes / TTM batching and AddStockDialog.
  const tickers = computed(() => holdings.value.map(holding => holding.ticker))
  const status = useState<'idle' | 'pending' | 'success' | 'error'>(
    'portfolio-status',
    () => 'idle',
  )
  const error = ref<unknown>(null)

  async function fetchHoldings() {
    if (!auth.isAuthenticated) {
      holdings.value = []
      status.value = 'idle'
      return
    }
    status.value = 'pending'
    error.value = null
    try {
      holdings.value = await $api<PortfolioHolding[]>('/portfolio')
      status.value = 'success'
    } catch (caughtError) {
      error.value = caughtError
      status.value = 'error'
      holdings.value = []
    }
  }

  async function addTickers(tickersToAdd: string[]) {
    if (tickersToAdd.length === 0) return null
    const response = await $api<AddStocksToPortfolioResponse>('/portfolio/stocks', {
      method: 'POST',
      body: { tickers: tickersToAdd },
    })
    await fetchHoldings()
    return response
  }

  async function removeTickers(tickersToRemove: string[]) {
    if (tickersToRemove.length === 0) return null
    const response = await $api<RemoveStocksFromPortfolioResponse>('/portfolio/stocks', {
      method: 'DELETE',
      body: { tickers: tickersToRemove },
    })
    await fetchHoldings()
    return response
  }

  return { holdings, tickers, status, error, fetchHoldings, addTickers, removeTickers }
}
