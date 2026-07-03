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

  // Per-quarter institutional-ownership trend (BE-pending endpoint). Kept
  // separate so a missing endpoint degrades to an empty chart, not a tab error.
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

  // ── Ownership-trend fallback ──────────────────────────────────────────────
  // The history endpoint is BE-pending. Until it ships, synthesize a plausible
  // ~8-quarter trend from the CURRENT snapshot (real holder count + total value
  // for this exact stock) so the chart is demoable. Clearly flagged as demo.
  const usingMockHistory = computed(() => history.value.length === 0 && investors.value.length > 0)

  const historyPoints = computed<StockInvestorHistoryPoint[]>(() => {
    if (history.value.length > 0) return history.value
    if (!usingMockHistory.value || !data.value) return []

    const holdersNow = investors.value.length
    const valueNow = investors.value.reduce((sum, i) => sum + (i.valueUsd ?? 0), 0)
    // Gentle accumulation into the latest (real) quarter; last factor is 1.
    const factors = [0.61, 0.68, 0.66, 0.78, 0.84, 0.9, 0.95, 1]

    let y = data.value.year
    let q = data.value.quarter
    const quarters: { year: number, quarter: number }[] = []
    for (let i = 0; i < factors.length; i++) {
      quarters.unshift({ year: y, quarter: q })
      q -= 1
      if (q < 1) {
        q = 4
        y -= 1
      }
    }

    return quarters.map((qt, i) => {
      const f = factors[i]!
      return {
        year: qt.year,
        quarter: qt.quarter,
        label: `Q${qt.quarter} ${qt.year}`,
        holdersCount: Math.max(1, Math.round(holdersNow * f)),
        totalShares: 0,
        totalValueUsd: Math.round(valueNow * f),
      }
    })
  })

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

  // Best-effort: the history endpoint is BE-pending; on any failure (e.g. 404)
  // we leave `history` empty so the trend chart shows its empty state.
  let historyRequestId = 0

  async function fetchHistory() {
    if (import.meta.server) return
    if (!ticker.value) return
    const id = ++historyRequestId
    try {
      const res = await $api<StockInvestorsHistory>(`/stocks/${ticker.value}/investors/history`)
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
    usingMockHistory,
    status,
    refresh: () => {
      fetchInvestors()
      fetchHistory()
    },
  }
}
