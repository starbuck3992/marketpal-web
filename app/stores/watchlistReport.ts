import type {
  ReportSummary,
  StockSummary,
  WatchlistWeeklyReport,
} from '~/types/api-models'

/**
 * Holds weekly-report state for all watchlists in the current session.
 * Pure in-memory cache — refresh resets everything, that is intentional.
 *
 * Three independent caches:
 *  - `historyByWatchlistId` — list of report summaries per watchlist
 *  - `selectedReportIdByWatchlistId` — which report is currently displayed
 *  - `reportById` — fully fetched report contents (one entry per report id)
 *  - `metadataByTicker` — bulk-fetched stock summaries shared across reports
 */
export const useWatchlistReportStore = defineStore('watchlist-report', () => {
  const historyByWatchlistId = ref<Record<string, ReportSummary[]>>({})
  const selectedReportIdByWatchlistId = ref<Record<string, string | null>>({})
  const reportById = ref<Record<string, WatchlistWeeklyReport>>({})
  const metadataByTicker = ref<Record<string, StockSummary>>({})

  function setHistory(watchlistId: string, items: ReportSummary[]) {
    historyByWatchlistId.value = {
      ...historyByWatchlistId.value,
      [watchlistId]: items,
    }
  }

  function setSelectedReportId(watchlistId: string, reportId: string | null) {
    selectedReportIdByWatchlistId.value = {
      ...selectedReportIdByWatchlistId.value,
      [watchlistId]: reportId,
    }
  }

  function setReport(reportId: string, content: WatchlistWeeklyReport) {
    reportById.value = {
      ...reportById.value,
      [reportId]: content,
    }
  }

  function mergeMetadata(summaries: StockSummary[]) {
    const merged = { ...metadataByTicker.value }
    for (const summary of summaries) {
      merged[summary.ticker] = summary
    }
    metadataByTicker.value = merged
  }

  /**
   * After a successful POST we want the new report inserted at the top of the
   * history list without an extra GET round-trip. The caller already has the
   * id + period from the POST response.
   */
  function prependHistoryEntry(watchlistId: string, summary: ReportSummary) {
    const previous = historyByWatchlistId.value[watchlistId] ?? []
    const withoutDuplicate = previous.filter(item => item.id !== summary.id)
    setHistory(watchlistId, [summary, ...withoutDuplicate])
  }

  return {
    historyByWatchlistId,
    selectedReportIdByWatchlistId,
    reportById,
    metadataByTicker,
    setHistory,
    setSelectedReportId,
    setReport,
    mergeMetadata,
    prependHistoryEntry,
  }
})
