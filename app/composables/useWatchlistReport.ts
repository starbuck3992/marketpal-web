import { DateTime } from 'luxon'
import type {
  ReportSummary,
  StockReportItem,
  StockSummary,
  WatchlistWeeklyReport,
} from '~/types/api-models'
import { ReportType } from '~/types/api-models'

export interface SignificantStockView {
  item: StockReportItem
  metadata: StockSummary | null
}

export interface QuietStockView {
  ticker: string
  metadata: StockSummary | null
}

/**
 * Public shape of a `useWatchlistReport()` call.
 * Use this when passing the composable instance down to child components.
 */
export type WatchlistReportInstance = ReturnType<typeof useWatchlistReport>

export interface UseWatchlistReportOptions {
  // When true, `ensureLoaded()` calls `generate()` if the current Mon-Sun
  // window has no report yet. The BE endpoint is idempotent, so calling it
  // for an already-generated week is a no-op and returns the existing report.
  autoGenerate?: Ref<boolean>
  // Gates auto-generate so we never POST against a watchlist with no tickers
  // (the BE would return 400 BadRequest).
  hasTickers?: Ref<boolean>
}

/**
 * Orchestrates report state for a single watchlist. Reads/writes through the
 * Pinia store so multiple consumers stay in sync, and triggers API calls
 * lazily — nothing fetches until `ensureLoaded()` is called (typically when
 * the report section is first expanded).
 */
export function useWatchlistReport(
  watchlistId: Ref<string>,
  options: UseWatchlistReportOptions = {},
) {
  const store = useWatchlistReportStore()
  const api = useWatchlistReportApi()

  // ── Reactive lookups into the store ───────────────────────────────────

  const history = computed<ReportSummary[]>(
    () => store.historyByWatchlistId[watchlistId.value] ?? [],
  )

  const selectedReportId = computed<string | null>(
    () => store.selectedReportIdByWatchlistId[watchlistId.value] ?? null,
  )

  const selectedReport = computed<WatchlistWeeklyReport | null>(() => {
    if (!selectedReportId.value) return null
    return store.reportById[selectedReportId.value] ?? null
  })

  const latestSummary = computed<ReportSummary | null>(
    () => history.value[0] ?? null,
  )

  // ── Loading / error state (per-instance, not shared via store) ───────

  const loadingHistory = ref(false)
  const loadingReport = ref(false)
  const generating = ref(false)
  const error = ref<unknown>(null)
  const hasLoadedHistory = ref(false)
  // Tracks whether we've already fired the auto-generate path for the current
  // watchlist this session. Prevents duplicate POSTs when the user switches
  // between Stocks/Report tabs with the toggle ON.
  const autoGenerateAttemptedForWatchlistId = ref<string | null>(null)

  const isBusy = computed(
    () => loadingHistory.value || loadingReport.value || generating.value,
  )

  // ── Derived report views (join report data + ticker metadata) ────────

  const significantStocks = computed<SignificantStockView[]>(() => {
    if (!selectedReport.value) return []
    const stocks = selectedReport.value.stocks ?? []
    return stocks.map((item) => ({
      item,
      metadata: store.metadataByTicker[item.ticker] ?? null,
    }))
  })

  const quietStocks = computed<QuietStockView[]>(() => {
    if (!selectedReport.value) return []
    const tickers = selectedReport.value.quietStocks ?? []
    return tickers.map((ticker) => ({
      ticker,
      metadata: store.metadataByTicker[ticker] ?? null,
    }))
  })

  // A "stub" report is one where Claude flagged no significant stocks. The
  // summary may still carry a usable narrative. Quiet stocks can be empty too
  // (e.g. zero-tickers fallback path on BE).
  const isStubReport = computed<boolean>(() => {
    if (!selectedReport.value) return false
    const stocks = selectedReport.value.stocks ?? []
    return stocks.length === 0
  })

  /**
   * "This week" = the most recently completed Mon–Sun window, mirroring the
   * BE's `PreviousCompletedWeek` calculation. Used to decide whether
   * `Generate now` is meaningful or whether we already have a report for the
   * current period.
   */
  const previousCompletedWeekStart = computed<string>(() => {
    const today = DateTime.utc().startOf('day')
    // Luxon: Monday = 1, Sunday = 7. We want the Monday of the most recently
    // completed Sunday. Today=Sun → use the Monday that started 6 days ago;
    // today=Mon → previous Monday (week not yet complete).
    let daysSincePastSunday = today.weekday % 7
    if (daysSincePastSunday === 0) daysSincePastSunday = 7
    const sunday = today.minus({ days: daysSincePastSunday })
    const monday = sunday.minus({ days: 6 })
    return monday.toISODate() ?? ''
  })

  const canGenerateThisWeek = computed<boolean>(() => {
    if (generating.value) return false
    if (!latestSummary.value) return true
    return latestSummary.value.periodStart < previousCompletedWeekStart.value
  })

  // Reset the auto-generate "already attempted" flag whenever the user opts
  // back in (OFF → ON) or switches to a different watchlist. Without this a
  // user who toggles OFF then ON again would not see a fresh generate.
  watch(
    () => [watchlistId.value, options.autoGenerate?.value] as const,
    (current, previous) => {
      const previousWatchlistId = previous?.[0]
      const previousEnabled = previous?.[1]
      const [, enabled] = current
      const watchlistChanged = previousWatchlistId !== watchlistId.value
      const reEnabledOnSameWatchlist
        = !watchlistChanged && previousEnabled === false && enabled === true
      if (watchlistChanged || reEnabledOnSameWatchlist) {
        autoGenerateAttemptedForWatchlistId.value = null
      }
    },
  )

  // ── Actions ───────────────────────────────────────────────────────────

  async function ensureLoaded() {
    if (!hasLoadedHistory.value) {
      await loadHistory()
      if (history.value.length > 0 && !selectedReport.value) {
        await selectReport(history.value[0]!.id)
      }
    }
    // Always evaluate auto-generate: this handles both the initial load and
    // the case where the user flips the toggle ON after history is cached.
    // The maybeAutoGenerate guard short-circuits repeat calls per watchlist.
    await maybeAutoGenerate()
  }

  // Triggers a Generate call when the watchlist is opted in and the current
  // Mon-Sun window is missing. The BE endpoint is idempotent, but we still
  // gate locally to avoid spurious requests and to keep the toast/error UX
  // tied to genuine new generation attempts. We also remember that we've
  // attempted this watchlist so toggling between tabs doesn't refire.
  async function maybeAutoGenerate() {
    const isAutoEnabled = options.autoGenerate?.value === true
    const hasAtLeastOneTicker = options.hasTickers?.value === true
    if (!isAutoEnabled || !hasAtLeastOneTicker) return
    if (autoGenerateAttemptedForWatchlistId.value === watchlistId.value) return
    if (!canGenerateThisWeek.value) return
    autoGenerateAttemptedForWatchlistId.value = watchlistId.value
    try {
      await generate()
    } catch {
      // Errors surface via the standard error state on next render. The 429
      // path is handled globally by the api interceptor (TokenLimitModal).
    }
  }

  async function loadHistory() {
    if (!watchlistId.value) return
    loadingHistory.value = true
    error.value = null
    try {
      const items = await api.listHistory(watchlistId.value)
      const sorted = [...items].sort((a, b) =>
        b.periodStart.localeCompare(a.periodStart),
      )
      store.setHistory(watchlistId.value, sorted)
      hasLoadedHistory.value = true
    } catch (caughtError) {
      error.value = caughtError
    } finally {
      loadingHistory.value = false
    }
  }

  async function selectReport(reportId: string) {
    if (!reportId) return
    store.setSelectedReportId(watchlistId.value, reportId)

    const alreadyCached = !!store.reportById[reportId]
    if (alreadyCached) {
      await hydrateMetadataFor(store.reportById[reportId]!)
      return
    }

    loadingReport.value = true
    error.value = null
    try {
      const response = await api.getReport(reportId)
      const content = response.content as WatchlistWeeklyReport
      store.setReport(reportId, content)
      await hydrateMetadataFor(content)
    } catch (caughtError) {
      error.value = caughtError
    } finally {
      loadingReport.value = false
    }
  }

  async function generate() {
    if (!watchlistId.value || generating.value) return
    generating.value = true
    error.value = null
    try {
      const response = await api.generateWeekly(watchlistId.value)
      const content = response.report
      store.setReport(response.id, content)
      store.setSelectedReportId(watchlistId.value, response.id)
      store.prependHistoryEntry(watchlistId.value, {
        id: response.id,
        type: ReportType.WatchlistWeekly,
        watchlistId: watchlistId.value,
        periodStart: content.weekStart,
        periodEnd: content.weekEnd,
        createdAt: new Date().toISOString(),
      })
      hasLoadedHistory.value = true
      await hydrateMetadataFor(content)
    } catch (caughtError) {
      error.value = caughtError
      throw caughtError
    } finally {
      generating.value = false
    }
  }

  async function retry() {
    await ensureLoaded()
  }

  /**
   * Bulk-fetch metadata for every ticker referenced in the report (significant
   * + quiet), skipping anything we've already seen this session.
   */
  async function hydrateMetadataFor(report: WatchlistWeeklyReport) {
    const stocks = report.stocks ?? []
    const quietTickers = report.quietStocks ?? []
    const allTickers = [...stocks.map((stock) => stock.ticker), ...quietTickers]
    const missingTickers = allTickers.filter(
      (ticker) => !store.metadataByTicker[ticker],
    )
    if (missingTickers.length === 0) return
    try {
      const summaries = await api.fetchStockSummaries(missingTickers)
      store.mergeMetadata(summaries)
    } catch {
      // Metadata is decorative — if it fails we still render the report
      // using just the data from the report itself.
    }
  }

  return {
    // state
    history,
    selectedReportId,
    selectedReport,
    latestSummary,
    significantStocks,
    quietStocks,
    isStubReport,
    canGenerateThisWeek,
    hasLoadedHistory,
    isBusy,
    loadingHistory,
    loadingReport,
    generating,
    error,
    // actions
    ensureLoaded,
    selectReport,
    generate,
    retry,
  }
}
