export function useFavorites() {
  const { $api } = useNuxtApp()
  const auth = useAuthStore()

  const favorites = ref<Set<string>>(new Set())
  const loading = ref(false)
  const initialized = ref(false)

  async function fetch() {
    if (!auth.isAuthenticated) return
    loading.value = true
    try {
      const tickers = await $api<string[]>('/watchlist/favorites')
      favorites.value = new Set(tickers)
    } catch {
      favorites.value = new Set()
    } finally {
      loading.value = false
      initialized.value = true
    }
  }

  return { favorites, loading, initialized, fetch }
}
