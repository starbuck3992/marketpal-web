import type { PerformanceSeries, PerformanceSeriesPoint } from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

/**
 * Quarterly cumulative investor-vs-S&P-500 return series. Pass a slug ref for
 * one investor (GET /investors/{slug}/performance/series) or `null` for the
 * equal-weighted aggregate across the curated set
 * (GET /investors/performance/series). Empty points until the filer has been
 * resynced post-deploy — callers fall back to the scalar bars / hide.
 */
export function useInvestorPerformanceSeries(slug: Ref<string> | null = null) {
  const { $api } = useNuxtApp()

  const points = ref<PerformanceSeriesPoint[]>([])
  const status = ref<FetchStatus>('idle')

  // Drop out-of-order responses during rapid navigation between investors.
  let requestId = 0

  async function fetchSeries() {
    // JWT-only endpoint; skip the wasted server-render request.
    if (import.meta.server) return
    if (slug && !slug.value) return
    const id = ++requestId
    status.value = 'pending'
    try {
      const url = slug
        ? `/investors/${slug.value}/performance/series`
        : '/investors/performance/series'
      const res = await $api<PerformanceSeries>(url)
      if (id !== requestId) return
      points.value = res.points ?? []
      status.value = 'success'
    } catch {
      if (id !== requestId) return
      points.value = []
      status.value = 'error'
    }
  }

  if (slug) {
    watch(slug, fetchSeries, { immediate: true })
  } else {
    onMounted(fetchSeries)
  }

  return { points, status, refresh: fetchSeries }
}
