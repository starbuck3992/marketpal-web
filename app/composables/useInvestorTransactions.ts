import type { InvestorTransaction, PagedList } from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

export const TRANSACTIONS_PAGE_SIZE = 50

// Sort options for the transaction feed → Gridify `orderBy` strings.
// Field names must match FilerHoldingGridifyMapper on the BE.
export const TRANSACTION_SORTS = [
  { value: 'year desc,quarter desc,valueUsd desc', labelKey: 'investors.txSort.recent' },
  { value: 'valueUsd desc', labelKey: 'investors.txSort.value' },
  { value: 'changeInWeightPct desc', labelKey: 'investors.txSort.topBuys' },
  { value: 'changeInWeightPct asc', labelKey: 'investors.txSort.topSells' },
] as const

/**
 * Portfolio-wide transaction feed for an investor, backed by
 * GET /investors/{slug}/transactions (Gridify, newest first). Every buy/trim/
 * new/exit across every stock and quarter, paginated. Client-side only
 * (JWT required); refetches when the slug, sort, or page changes.
 */
export function useInvestorTransactions(slug: Ref<string>) {
  const { $api } = useNuxtApp()

  const items = ref<InvestorTransaction[]>([])
  const page = ref(1)
  const totalItems = ref(0)
  const totalPages = ref(0)
  const orderBy = ref<string>(TRANSACTION_SORTS[0].value)
  const status = ref<FetchStatus>('idle')

  // Drop out-of-order responses during rapid sort/page switching.
  let requestId = 0

  async function fetchPage() {
    // JWT-only endpoint; skip the wasted server-render request.
    if (import.meta.server) return
    if (!slug.value) return
    const id = ++requestId
    status.value = 'pending'
    try {
      const res = await $api<PagedList<InvestorTransaction>>(
        `/investors/${slug.value}/transactions`,
        {
          query: {
            page: page.value,
            pageSize: TRANSACTIONS_PAGE_SIZE,
            orderBy: orderBy.value,
          },
        },
      )
      if (id !== requestId) return
      items.value = res.items ?? []
      totalItems.value = res.totalItems ?? 0
      totalPages.value = res.totalPages ?? 0
      page.value = res.page || page.value
      status.value = 'success'
    } catch {
      if (id !== requestId) return
      items.value = []
      status.value = 'error'
    }
  }

  function setSort(value: string) {
    if (orderBy.value === value) return
    orderBy.value = value
    page.value = 1
  }

  // Reset to the first page whenever the investor changes.
  watch(slug, () => {
    page.value = 1
  })

  watch([slug, page, orderBy], fetchPage, { immediate: true })

  return {
    items,
    page,
    totalItems,
    totalPages,
    orderBy,
    status,
    setSort,
    refresh: fetchPage,
  }
}
