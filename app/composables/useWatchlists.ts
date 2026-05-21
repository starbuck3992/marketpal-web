import type { Watchlist, CreateWatchlistResponse } from '~/types/api-models'

const SELECTED_WATCHLIST_STORAGE_KEY = 'marketpal-watchlist-selected-id'

export function useWatchlists() {
  const { $api } = useNuxtApp()
  const auth = useAuthStore()

  const list = useState<Watchlist[]>('watchlists-list', () => [])
  const selectedId = useState<string | null>(
    'watchlist-selected-id',
    () => null,
  )
  const status = useState<'idle' | 'pending' | 'success' | 'error'>(
    'watchlists-status',
    () => 'idle',
  )
  const error = ref<unknown>(null)

  const selected = computed(
    () =>
      list.value.find((watchlist) => watchlist.id === selectedId.value) ?? null,
  )

  function restoreSelectedFromStorage() {
    if (!import.meta.client) return
    if (list.value.length === 0) {
      selectedId.value = null
      return
    }
    const currentSelectionStillExists =
      selectedId.value &&
      list.value.some((watchlist) => watchlist.id === selectedId.value)
    if (currentSelectionStillExists) return

    const storedId = localStorage.getItem(SELECTED_WATCHLIST_STORAGE_KEY)
    const storedSelectionExists =
      storedId && list.value.some((watchlist) => watchlist.id === storedId)
    selectedId.value = storedSelectionExists ? storedId : list.value[0]!.id
  }

  async function fetchAll() {
    if (!auth.isAuthenticated) {
      list.value = []
      selectedId.value = null
      status.value = 'idle'
      return
    }
    status.value = 'pending'
    error.value = null
    try {
      list.value = await $api<Watchlist[]>('/watchlist')
      status.value = 'success'
      restoreSelectedFromStorage()
    } catch (caughtError) {
      error.value = caughtError
      status.value = 'error'
    }
  }

  function select(watchlistId: string) {
    selectedId.value = watchlistId
    if (import.meta.client)
      localStorage.setItem(SELECTED_WATCHLIST_STORAGE_KEY, watchlistId)
  }

  async function create(name: string) {
    const response = await $api<CreateWatchlistResponse>('/watchlist', {
      method: 'POST',
      body: { name },
    })
    await fetchAll()
    select(response.id)
    return response
  }

  async function rename(watchlistId: string, newName: string) {
    await $api(`/watchlist/${watchlistId}`, {
      method: 'PATCH',
      body: { name: newName },
    })
    await fetchAll()
  }

  async function updateAutoGenerate(watchlistId: string, enabled: boolean) {
    const watchlist = list.value.find(item => item.id === watchlistId)
    const previousValue = watchlist?.autoGenerateReport ?? false
    // Apply the change locally before the round-trip so the switch in the UI
    // does not feel laggy. We roll back on failure so the visible state
    // stays in sync with the server.
    if (watchlist) watchlist.autoGenerateReport = enabled
    try {
      await $api(`/watchlist/${watchlistId}/auto-generate`, {
        method: 'PUT',
        body: { enabled },
      })
    } catch (caughtError) {
      if (watchlist) watchlist.autoGenerateReport = previousValue
      throw caughtError
    }
  }

  async function remove(watchlistId: string) {
    await $api(`/watchlist/${watchlistId}`, { method: 'DELETE' })
    if (selectedId.value === watchlistId) {
      selectedId.value = null
      if (import.meta.client)
        localStorage.removeItem(SELECTED_WATCHLIST_STORAGE_KEY)
    }
    await fetchAll()
  }

  return {
    list,
    selected,
    selectedId,
    status,
    error,
    fetchAll,
    select,
    create,
    rename,
    updateAutoGenerate,
    remove,
  }
}
