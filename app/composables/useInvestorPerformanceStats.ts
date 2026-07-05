import type { PerformanceBeatStat, PerformanceStats } from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

/**
 * "X of N curated investors beat the S&P 500" per horizon, backed by
 * GET /investors/performance/stats — the honest headline stat for the list
 * page (the equal-weighted aggregate line mostly lags the index, so the beat
 * counts lead and the composite chart is secondary).
 */
export function useInvestorPerformanceStats() {
  const { $api } = useNuxtApp()

  const horizons = ref<PerformanceBeatStat[]>([])
  const status = ref<FetchStatus>('idle')

  async function fetchStats() {
    // JWT-only endpoint; skip the wasted server-render request.
    if (import.meta.server) return
    status.value = 'pending'
    try {
      const res = await $api<PerformanceStats>('/investors/performance/stats')
      horizons.value = (res.horizons ?? []).filter(h => h.total > 0)
      status.value = 'success'
    } catch {
      horizons.value = []
      status.value = 'error'
    }
  }

  onMounted(fetchStats)

  return { horizons, status, refresh: fetchStats }
}
