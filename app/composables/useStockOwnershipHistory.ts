import type { StockInvestorsHistory, StockInvestorHistoryPoint } from '~/types/api-models'

/**
 * ALL-institutions per-quarter ownership trend for a stock, backed by
 * GET /stocks/{ticker}/investors/history/all (FMP positions-summary aggregate).
 * Best-effort: on any failure (e.g. 404) `points` stays empty so the chart shows
 * its empty state rather than erroring the tab. First view lazily backfills on
 * the BE (throttled per stock), so it can be slow once, then instant.
 */
export function useStockOwnershipHistory(ticker: Ref<string>) {
  const { $api } = useNuxtApp()

  const points = ref<StockInvestorHistoryPoint[]>([])

  // Drop out-of-order responses when the ticker changes quickly.
  let requestId = 0

  async function fetchHistory() {
    if (import.meta.server) return
    if (!ticker.value) return
    const id = ++requestId
    try {
      const res = await $api<StockInvestorsHistory>(`/stocks/${ticker.value}/investors/history/all`)
      if (id !== requestId) return
      points.value = res.points ?? []
    } catch {
      if (id !== requestId) return
      points.value = []
    }
  }

  watch(ticker, fetchHistory, { immediate: true })

  return { points, refresh: fetchHistory }
}
