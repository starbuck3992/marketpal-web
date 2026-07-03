export type WatchlistViewMode = 'grid' | 'table'

export const useUiSessionStore = defineStore(
  'ui-session',
  () => {
    const watchlistViewMode = ref<WatchlistViewMode>('grid')
    const investorsViewMode = ref<WatchlistViewMode>('grid')
    const calendarWatchlistFilterIds = ref<string[]>([])
    const calendarFilterInitialized = ref(false)

    function setWatchlistViewMode(mode: WatchlistViewMode) {
      watchlistViewMode.value = mode
    }

    function setInvestorsViewMode(mode: WatchlistViewMode) {
      investorsViewMode.value = mode
    }

    function setCalendarWatchlistFilter(ids: Iterable<string>) {
      calendarWatchlistFilterIds.value = [...new Set(ids)]
      calendarFilterInitialized.value = true
    }

    return {
      watchlistViewMode,
      investorsViewMode,
      calendarWatchlistFilterIds,
      calendarFilterInitialized,
      setWatchlistViewMode,
      setInvestorsViewMode,
      setCalendarWatchlistFilter,
    }
  },
  { persist: true },
)
