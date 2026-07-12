import type {
  InvestorDetail,
  InvestorPerformance,
  InvestorQuarter,
} from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

/**
 * Loads an investor's profile bundle: detail + reported quarters + performance
 * scalars. Client-side only (JWT required). Owns the selected-quarter cursor
 * used by the holdings view, defaulting to the most recent reported quarter.
 */
export function useInvestorProfile(slug: Ref<string>) {
  const { $api } = useNuxtApp()

  const detail = ref<InvestorDetail | null>(null)
  const quarters = ref<InvestorQuarter[]>([])
  const performance = ref<InvestorPerformance | null>(null)
  const status = ref<FetchStatus>('idle')

  // Selected quarter cursor (year/quarter) — defaults to the newest reported.
  const selectedYear = ref<number | null>(null)
  const selectedQuarter = ref<number | null>(null)

  const selected = computed<InvestorQuarter | null>(() => {
    if (selectedYear.value == null || selectedQuarter.value == null) return null
    return (
      quarters.value.find(
        q => q.year === selectedYear.value && q.quarter === selectedQuarter.value,
      ) ?? null
    )
  })

  function selectQuarter(year: number, quarter: number) {
    selectedYear.value = year
    selectedQuarter.value = quarter
  }

  // Drop out-of-order responses during rapid navigation between investors.
  let requestId = 0
  // Which slug the current cursor belongs to — lets refresh() keep the user's
  // quarter selection while a slug change resets it.
  let loadedSlug: string | null = null

  async function fetchAll() {
    // JWT-only endpoints; the server render would fire a wasted request.
    if (import.meta.server) return
    if (!slug.value) return

    // New investor → invalidate the old cursor immediately so dependents
    // (holdings) don't fetch slug B with slug A's quarter.
    if (slug.value !== loadedSlug) {
      selectedYear.value = null
      selectedQuarter.value = null
    }

    const id = ++requestId
    status.value = 'pending'
    try {
      const [detailRes, quartersRes, perfRes] = await Promise.all([
        $api<InvestorDetail>(`/investors/${slug.value}`),
        $api<InvestorQuarter[]>(`/investors/${slug.value}/quarters`),
        $api<InvestorPerformance>(`/investors/${slug.value}/performance`).catch(
          () => null,
        ),
      ])
      if (id !== requestId) return

      detail.value = detailRes
      quarters.value = quartersRes ?? []
      performance.value = perfRes
      loadedSlug = slug.value

      // Seed the quarter cursor from the latest reported quarter — but keep a
      // still-valid user selection (e.g. refresh/retry on an older quarter).
      const current = selected.value
      if (!current) {
        const latest = detailRes.latestQuarter ?? quarters.value[0] ?? null
        if (latest) selectQuarter(latest.year, latest.quarter)
      }

      status.value = 'success'
    } catch {
      if (id !== requestId) return
      detail.value = null
      status.value = 'error'
    }
  }

  watch(slug, fetchAll, { immediate: true })

  return {
    detail,
    quarters,
    performance,
    status,
    selected,
    selectedYear,
    selectedQuarter,
    selectQuarter,
    refresh: fetchAll,
  }
}
