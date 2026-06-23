import type { Watchlist } from '~/types/api-models'

const STORAGE_KEY = 'marketpal-dashboard-source'

type DashboardSourceType = 'portfolio' | 'watchlist'

// Shared selection of the dashboard SOURCE: the user's portfolio (default) or
// one of their watchlists. Backed by useState so the parent selector and every
// section page stay in sync, and persisted to localStorage across visits.
export function useDashboardSource() {
  const { list: watchlists, status: watchlistsStatus, fetchAll } = useWatchlists()

  const sourceType = useState<DashboardSourceType>(
    'dashboard-source-type',
    () => 'portfolio',
  )
  const watchlistId = useState<string | null>(
    'dashboard-source-watchlist-id',
    () => null,
  )
  const restored = useState<boolean>('dashboard-source-restored', () => false)

  const selectedWatchlist = computed<Watchlist | null>(
    () => watchlists.value.find(watchlist => watchlist.id === watchlistId.value) ?? null,
  )

  // Query params merged into every dashboard section request. Empty object →
  // portfolio source (always valid). A watchlistId → that watchlist's stocks.
  const sourceQuery = computed<Record<string, string>>(() => {
    const query: Record<string, string> = {}
    if (sourceType.value === 'watchlist' && watchlistId.value) {
      query.watchlistId = watchlistId.value
    }
    return query
  })

  function persist() {
    if (!import.meta.client) return
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ sourceType: sourceType.value, watchlistId: watchlistId.value }),
    )
  }

  function restoreFromStorage() {
    if (!import.meta.client || restored.value) return
    restored.value = true
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return
      const parsed = JSON.parse(raw) as {
        sourceType?: DashboardSourceType
        watchlistId?: string | null
      }
      if (parsed.sourceType === 'watchlist' && parsed.watchlistId) {
        sourceType.value = 'watchlist'
        watchlistId.value = parsed.watchlistId
      }
    } catch {
      // Corrupt storage → keep the portfolio default.
    }
  }

  // Restore as soon as any consumer is created on the client, so the section
  // composables read the persisted source before their first fetch.
  restoreFromStorage()

  function selectPortfolio() {
    sourceType.value = 'portfolio'
    watchlistId.value = null
    persist()
  }

  function selectWatchlist(id: string) {
    sourceType.value = 'watchlist'
    watchlistId.value = id
    persist()
  }

  // Called by section composables on a 404 (the selected watchlist was deleted
  // or isn't owned by the caller). Falls back to the always-valid portfolio.
  function resetToPortfolio() {
    if (sourceType.value === 'portfolio') return
    selectPortfolio()
  }

  // Fetches the watchlist options (for the selector) and validates any restored
  // watchlistId still exists once the list is known.
  async function ensureLoaded() {
    restoreFromStorage()
    await fetchAll()
    if (
      sourceType.value === 'watchlist'
      && watchlistId.value
      && !watchlists.value.some(watchlist => watchlist.id === watchlistId.value)
    ) {
      selectPortfolio()
    }
  }

  return {
    sourceType,
    watchlistId,
    watchlists,
    watchlistsStatus,
    selectedWatchlist,
    sourceQuery,
    selectPortfolio,
    selectWatchlist,
    resetToPortfolio,
    ensureLoaded,
  }
}
