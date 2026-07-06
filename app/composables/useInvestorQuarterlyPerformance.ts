import type { QuarterlyPerformance, QuarterlyPerformancePoint } from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

/**
 * Per-quarter investor returns vs the S&P 500, backed by
 * GET /investors/{slug}/performance/quarterly. When the endpoint returns
 * nothing (e.g. a filer with no synced performance yet), `points` stays empty
 * and the UI shows its empty state — no demo/placeholder data is substituted.
 */
export function useInvestorQuarterlyPerformance(slug: Ref<string>) {
  const { $api } = useNuxtApp()

  const points = ref<QuarterlyPerformancePoint[]>([])
  const status = ref<FetchStatus>('idle')

  // Drop out-of-order responses during rapid navigation between investors.
  let requestId = 0

  async function fetchQuarterly() {
    // JWT-only endpoint; skip the wasted server-render request.
    if (import.meta.server) return
    if (!slug.value) return
    const id = ++requestId
    status.value = 'pending'
    try {
      const res = await $api<QuarterlyPerformance>(
        `/investors/${slug.value}/performance/quarterly`,
      )
      if (id !== requestId) return
      points.value = res.points ?? []
      status.value = 'success'
    } catch {
      if (id !== requestId) return
      points.value = []
      status.value = 'success' // no data is a valid steady state — show the empty state
    }
  }

  watch(slug, fetchQuarterly, { immediate: true })

  return { points, status, refresh: fetchQuarterly }
}
