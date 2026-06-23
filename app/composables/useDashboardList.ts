import type { Ref } from 'vue'

// Generic client-side fetchers for the dashboard sections (earnings, insider).
// Both read the shared source from useDashboardSource and reload whenever it
// changes. A 404 means the selected watchlist was deleted / not owned — we
// fall back to the portfolio, which reloads via the source watcher.

interface DashboardPage<T> {
  totalCount: number
  items: T[]
}

function getErrorStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined
  const candidate = error as { response?: { status?: number }, statusCode?: number }
  return candidate.response?.status ?? candidate.statusCode
}

// Paged list (GET {endpoint}?watchlistId&page&limit → { totalCount, items }).
// `page` is 0-based to match the BE; pagination is driven via `setPage`.
export function useDashboardPaged<T>(endpoint: string, options: { limit?: number } = {}) {
  const { $api } = useNuxtApp()
  const source = useDashboardSource()

  const items = ref<T[]>([]) as Ref<T[]>
  const totalCount = ref(0)
  const page = ref(0)
  const limit = ref(options.limit ?? 20)
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const error = ref<unknown>(null)

  async function fetchPage() {
    if (import.meta.server) return
    status.value = 'pending'
    error.value = null
    try {
      const response = await $api<DashboardPage<T>>(endpoint, {
        query: { ...source.sourceQuery.value, page: page.value, limit: limit.value },
      })
      items.value = response.items
      totalCount.value = response.totalCount
      status.value = 'success'
    } catch (caughtError) {
      if (getErrorStatus(caughtError) === 404 && source.sourceType.value === 'watchlist') {
        source.resetToPortfolio()
        return
      }
      error.value = caughtError
      status.value = 'error'
      items.value = []
      totalCount.value = 0
    }
  }

  function setPage(nextPage: number) {
    page.value = Math.max(0, nextPage)
    fetchPage()
  }

  // Source change → back to page 0 and refetch. Immediate covers the initial
  // client load (the server guard above skips the SSR pass).
  watch(
    () => source.sourceQuery.value,
    () => {
      page.value = 0
      fetchPage()
    },
    { immediate: true, deep: true },
  )

  return { items, totalCount, page, limit, status, error, refresh: fetchPage, setPage }
}

// Slim highlights strip (GET {endpoint}?watchlistId&limit → T[]).
export function useDashboardHighlights<T>(endpoint: string, options: { limit?: number } = {}) {
  const { $api } = useNuxtApp()
  const source = useDashboardSource()

  const items = ref<T[]>([]) as Ref<T[]>
  const limit = ref(options.limit ?? 5)
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const error = ref<unknown>(null)

  async function fetchHighlights() {
    if (import.meta.server) return
    status.value = 'pending'
    error.value = null
    try {
      items.value = await $api<T[]>(endpoint, {
        query: { ...source.sourceQuery.value, limit: limit.value },
      })
      status.value = 'success'
    } catch (caughtError) {
      if (getErrorStatus(caughtError) === 404 && source.sourceType.value === 'watchlist') {
        source.resetToPortfolio()
        return
      }
      error.value = caughtError
      status.value = 'error'
      items.value = []
    }
  }

  watch(() => source.sourceQuery.value, fetchHighlights, { immediate: true, deep: true })

  return { items, limit, status, error, refresh: fetchHighlights }
}
