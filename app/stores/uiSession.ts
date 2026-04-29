export type WatchlistViewMode = 'grid' | 'table'

export const useUiSessionStore = defineStore(
  'ui-session',
  () => {
    const watchlistViewMode = ref<WatchlistViewMode>('grid')
    const calendarWatchlistFilterIds = ref<string[]>([])
    const calendarFilterInitialized = ref(false)

    function setWatchlistViewMode(mode: WatchlistViewMode) {
      watchlistViewMode.value = mode
    }

    function setCalendarWatchlistFilter(ids: Iterable<string>) {
      calendarWatchlistFilterIds.value = [...new Set(ids)]
      calendarFilterInitialized.value = true
    }

    return {
      watchlistViewMode,
      calendarWatchlistFilterIds,
      calendarFilterInitialized,
      setWatchlistViewMode,
      setCalendarWatchlistFilter,
    }
  },
  { persist: true },
)
