import type {
  GenerateWatchlistReportResponse,
  GetReportResponse,
  ReportSummary,
  StockSummary,
} from '~/types/api-models'

/**
 * Thin wrapper around the report endpoints + the bulk-stocks endpoint used to
 * hydrate ticker metadata. Holds no state — call sites are expected to do
 * orchestration themselves (see `useWatchlistReport`).
 */
export function useWatchlistReportApi() {
  const { $api } = useNuxtApp()

  async function listHistory(watchlistId: string): Promise<ReportSummary[]> {
    return await $api<ReportSummary[]>(`/reports/watchlist/${watchlistId}`)
  }

  async function getReport(reportId: string): Promise<GetReportResponse> {
    return await $api<GetReportResponse>(`/reports/${reportId}`)
  }

  async function generateWeekly(watchlistId: string): Promise<GenerateWatchlistReportResponse> {
    return await $api<GenerateWatchlistReportResponse>(
      `/reports/watchlist/${watchlistId}/weekly`,
      { method: 'POST' },
    )
  }

  async function fetchStockSummaries(tickers: string[]): Promise<StockSummary[]> {
    if (tickers.length === 0) return []
    return await $api<StockSummary[]>('/stocks', {
      query: { tickers: tickers.join(',') },
    })
  }

  return {
    listHistory,
    getReport,
    generateWeekly,
    fetchStockSummaries,
  }
}
