import type { StockAllInvestors } from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

export const ALL_INVESTORS_PAGE_SIZE = 50

/**
 * ALL institutional holders of a stock (reverse 13F view), paged, backed by
 * GET /stocks/{ticker}/investors/all. Fetches only while `enabled` is true
 * (the tab's "all institutions" mode) — the FIRST request per (stock, quarter)
 * triggers a lazy FMP import server-side and can take tens of seconds for
 * mega-caps, so callers show a patient loading state.
 */
export function useStockAllInvestors(ticker: Ref<string>, enabled: Ref<boolean>) {
  const { $api } = useNuxtApp()

  const data = ref<StockAllInvestors | null>(null)
  const status = ref<FetchStatus>('idle')
  const page = ref(1)

  const items = computed(() => data.value?.items ?? [])
  const summary = computed(() => data.value?.summary ?? null)
  const totalItems = computed(() => data.value?.totalItems ?? 0)
  const totalPages = computed(() => data.value?.totalPages ?? 0)

  // Drop out-of-order responses (ticker/page switching mid-flight).
  let requestId = 0

  async function fetchPage() {
    // JWT-only endpoint; skip the wasted server-render request.
    if (import.meta.server) return
    if (!enabled.value || !ticker.value) return
    const id = ++requestId
    status.value = 'pending'
    try {
      const res = await $api<StockAllInvestors>(
        `/stocks/${ticker.value}/investors/all`,
        { query: { page: page.value, pageSize: ALL_INVESTORS_PAGE_SIZE } },
      )
      if (id !== requestId) return
      data.value = res
      status.value = 'success'
    } catch {
      if (id !== requestId) return
      data.value = null
      status.value = 'error'
    }
  }

  // Reset paging when the stock changes; refetch on activation/page change.
  watch(ticker, () => {
    data.value = null
    status.value = 'idle'
    page.value = 1
  })
  watch([enabled, ticker, page], fetchPage, { immediate: true })

  return {
    data,
    items,
    summary,
    totalItems,
    totalPages,
    page,
    status,
    refresh: fetchPage,
  }
}
