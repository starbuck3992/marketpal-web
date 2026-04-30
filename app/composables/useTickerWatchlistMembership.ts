import type { Watchlist } from '~/types/api-models'

export function useTickerWatchlistMembership(ticker: MaybeRefOrGetter<string>) {
  const { $api } = useNuxtApp()
  const auth = useAuthStore()
  const { list: watchlists, fetchAll } = useWatchlists()

  const membershipByWatchlistId = ref<Record<string, boolean>>({})
  const isLoading = ref(false)

  const isInAnyWatchlist = computed(() =>
    Object.values(membershipByWatchlistId.value).some(isMember => isMember),
  )

  async function refreshMembership() {
    if (!auth.isAuthenticated) return
    const normalizedTicker = toValue(ticker).toUpperCase()

    if (watchlists.value.length === 0) await fetchAll()
    if (watchlists.value.length === 0) {
      membershipByWatchlistId.value = {}
      return
    }

    isLoading.value = true
    try {
      const containingWatchlists = await $api<Watchlist[]>(
        `/watchlist/contains/${normalizedTicker}`,
      ).catch(() => [] as Watchlist[])
      const containingIds = new Set(containingWatchlists.map(watchlist => watchlist.id))
      membershipByWatchlistId.value = Object.fromEntries(
        watchlists.value.map(watchlist => [watchlist.id, containingIds.has(watchlist.id)]),
      )
    } finally {
      isLoading.value = false
    }
  }

  async function addTickerToWatchlist(watchlistId: string) {
    const normalizedTicker = toValue(ticker).toUpperCase()
    await $api(`/watchlist/${watchlistId}/stocks`, {
      method: 'POST',
      body: { tickers: [normalizedTicker] },
    })
    membershipByWatchlistId.value = {
      ...membershipByWatchlistId.value,
      [watchlistId]: true,
    }
  }

  async function removeTickerFromWatchlist(watchlistId: string) {
    const normalizedTicker = toValue(ticker).toUpperCase()
    await $api(`/watchlist/${watchlistId}/stocks`, {
      method: 'DELETE',
      body: { tickers: [normalizedTicker] },
    })
    membershipByWatchlistId.value = {
      ...membershipByWatchlistId.value,
      [watchlistId]: false,
    }
  }

  async function toggleTickerMembership(watchlistId: string) {
    if (membershipByWatchlistId.value[watchlistId]) {
      await removeTickerFromWatchlist(watchlistId)
    } else {
      await addTickerToWatchlist(watchlistId)
    }
  }

  watch(
    () => toValue(ticker),
    () => {
      membershipByWatchlistId.value = {}
      if (import.meta.client) refreshMembership()
    },
    { immediate: true },
  )

  return {
    watchlists,
    membershipByWatchlistId,
    isLoading,
    isInAnyWatchlist,
    refreshMembership,
    toggleTickerMembership,
  }
}
