import type { PortfolioSnapshot } from '~/types/api-models'

// One quarter's portfolio snapshot (paginated positions + full sectors).
// The fetch is driven explicitly by the caller (PositionsTable) via `refresh()`
// once a quarter has been resolved from /quarters: `immediate: false` skips the
// first run (year/quarter are null at mount) and `watch: false` disables Nuxt's
// implicit URL auto-watch so the caller is the single source of refetch.
export function useInvestorPortfolio(
  slug: Ref<string>,
  year: Ref<number | null>,
  quarter: Ref<number | null>,
  page: Ref<number>,
  limit = 50,
) {
  const { data, status, error, refresh } = useLazyAPI<PortfolioSnapshot>(
    () =>
      `/notable-investors/${slug.value}/portfolio?year=${year.value}&quarter=${quarter.value}&page=${page.value}&limit=${limit}`,
    { server: false, immediate: false, watch: false },
  )

  const totalPages = computed(() =>
    data.value ? Math.max(1, Math.ceil(data.value.totalPositions / limit)) : 1,
  )
  const hasNextPage = computed(() => page.value < totalPages.value - 1)
  const hasPrevPage = computed(() => page.value > 0)

  return { data, status, error, refresh, totalPages, hasNextPage, hasPrevPage }
}
