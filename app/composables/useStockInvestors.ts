import type {
  StockInvestors,
  StockInvestorPosition,
  StockInvestorsHistory,
  StockInvestorHistoryPoint,
} from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

/**
 * Institutional holders of a stock for the stock-detail Investors tab, backed
 * by GET /stocks/{ticker}/investors (globally latest reported quarter).
 * Derives the biggest holders and a buyers-vs-sellers aggregate from the
 * per-position QoQ signals.
 */
export function useStockInvestors(ticker: Ref<string>) {
  const { $api } = useNuxtApp()

  const data = ref<StockInvestors | null>(null)
  const status = ref<FetchStatus>('idle')

  // ALL-institutions per-quarter ownership trend (kept separate so a missing/slow
  // endpoint degrades to an empty chart, not a tab error).
  const history = ref<StockInvestorHistoryPoint[]>([])

  const investors = computed(() => data.value?.investors ?? [])

  // Largest holders by reported position value.
  const biggestHolders = computed<StockInvestorPosition[]>(() =>
    [...investors.value].sort((a, b) => b.valueUsd - a.valueUsd),
  )

  // % of shares outstanding held by all reporting institutions (BE-enrich —
  // null until the backend exposes it).
  const pctHeldByInstitutions = computed(() => data.value?.pctHeldByInstitutions ?? null)

  // Whether any holder carries a per-holder ownership % (drives the optional
  // "% owned" column). Absent until BE enrichment lands.
  const hasOwnership = computed(() => investors.value.some(i => i.ownershipPct != null))

  // ALL-institutions ownership trend (GET /stocks/{ticker}/investors/history/all) — FMP's
  // per-quarter positions-summary aggregate. Empty → the chart shows its empty state.
  // First view lazily backfills on the BE (throttled per stock).
  const historyPoints = computed<StockInvestorHistoryPoint[]>(() => history.value)

  // Aggregate institutional activity this quarter (counts of filers
  // adding/opening vs trimming/exiting the position).
  const buyersVsSellers = computed(() => {
    let buyers = 0
    let sellers = 0
    let opened = 0
    let exited = 0
    for (const inv of investors.value) {
      if (inv.isNew) opened++
      else if (inv.isSoldOut) exited++
      else if ((inv.sharesDelta ?? 0) > 0) buyers++
      else if ((inv.sharesDelta ?? 0) < 0) sellers++
    }
    return { buyers, sellers, opened, exited, total: investors.value.length }
  })

  // Drop out-of-order responses when the ticker changes quickly.
  let requestId = 0

  async function fetchInvestors() {
    // JWT-only endpoint; skip the wasted server-render request.
    if (import.meta.server) return
    if (!ticker.value) return
    const id = ++requestId
    status.value = 'pending'
    try {
      const res = await $api<StockInvestors>(`/stocks/${ticker.value}/investors`)
      if (id !== requestId) return
      data.value = res
      status.value = 'success'
    } catch {
      if (id !== requestId) return
      data.value = null
      status.value = 'error'
    }
  }

  // Best-effort: on any failure (e.g. 404) we leave `history` empty so the trend
  // chart shows its empty state rather than erroring the tab.
  let historyRequestId = 0

  async function fetchHistory() {
    if (import.meta.server) return
    if (!ticker.value) return
    const id = ++historyRequestId
    try {
      const res = await $api<StockInvestorsHistory>(`/stocks/${ticker.value}/investors/history/all`)
      if (id !== historyRequestId) return
      history.value = res.points ?? []
    } catch {
      if (id !== historyRequestId) return
      history.value = []
    }
  }

  watch(ticker, () => {
    fetchInvestors()
    fetchHistory()
  }, { immediate: true })

  return {
    data,
    investors,
    biggestHolders,
    buyersVsSellers,
    pctHeldByInstitutions,
    hasOwnership,
    history,
    historyPoints,
    status,
    refresh: () => {
      fetchInvestors()
      fetchHistory()
    },
  }
}
