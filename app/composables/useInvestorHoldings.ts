import type { HoldingsSnapshot } from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

export const HOLDINGS_PAGE_SIZE = 50

// Sort options for the holdings accordion → Gridify `orderBy` strings.
export const HOLDINGS_SORTS = [
  { value: 'valueUsd desc', labelKey: 'investors.holdingsSort.value' },
  { value: 'weightPct desc', labelKey: 'investors.holdingsSort.weight' },
  { value: 'changeInWeightPct desc', labelKey: 'investors.holdingsSort.topBuys' },
  { value: 'changeInWeightPct asc', labelKey: 'investors.holdingsSort.topSells' },
] as const

/**
 * Quarterly holdings snapshot for an investor (positions + sector allocation +
 * totals) backed by GET /investors/{slug}/holdings. Refetches when the slug or
 * the selected quarter changes. Sectors are returned whole (not paged) so the
 * allocation donut is always complete.
 */
export function useInvestorHoldings(
  slug: Ref<string>,
  year: Ref<number | null>,
  quarter: Ref<number | null>,
  options: { filter?: string, defaultOrderBy?: string } = {},
) {
  const { $api } = useNuxtApp()

  const snapshot = ref<HoldingsSnapshot | null>(null)
  const status = ref<FetchStatus>('idle')
  const page = ref(1)
  const orderBy = ref(options.defaultOrderBy ?? 'valueUsd desc')

  const positions = computed(() => snapshot.value?.positions ?? [])
  const sectors = computed(() => snapshot.value?.sectors ?? [])
  const totalPositions = computed(() => snapshot.value?.totalPositions ?? 0)
  const totalPages = computed(() => snapshot.value?.totalPages ?? 0)

  // Drop out-of-order responses during rapid quarter/sort/page switching.
  let requestId = 0

  async function fetchSnapshot() {
    // JWT-only endpoint; skip the wasted server-render request.
    if (import.meta.server) return
    if (!slug.value || year.value == null || quarter.value == null) return
    const id = ++requestId
    status.value = 'pending'
    try {
      const res = await $api<HoldingsSnapshot>(
        `/investors/${slug.value}/holdings`,
        {
          query: {
            year: year.value,
            quarter: quarter.value,
            page: page.value,
            pageSize: HOLDINGS_PAGE_SIZE,
            orderBy: orderBy.value,
            ...(options.filter ? { filter: options.filter } : {}),
          },
        },
      )
      if (id !== requestId) return
      snapshot.value = res
      status.value = 'success'
    } catch {
      if (id !== requestId) return
      snapshot.value = null
      status.value = 'error'
    }
  }

  function setSort(value: string) {
    if (orderBy.value === value) return
    orderBy.value = value
    page.value = 1
  }

  // Reset to the first page whenever the quarter changes.
  watch([slug, year, quarter], () => {
    page.value = 1
  })

  watch([slug, year, quarter, page, orderBy], fetchSnapshot, { immediate: true })

  return {
    snapshot,
    positions,
    sectors,
    totalPositions,
    totalPages,
    page,
    orderBy,
    status,
    setSort,
    refresh: fetchSnapshot,
  }
}
