import { DateTime } from 'luxon'
import type { InsiderTrade } from '~/types/api-models'

const PRICE_PADDING_DAYS = 30

export const INSIDER_RANGE_ITEMS = [
  { label: '1M', value: '1M' },
  { label: '3M', value: '3M' },
  { label: '1Y', value: '1Y' },
]

export const INSIDER_RANGE_OFFSETS: Record<string, () => DateTime> = {
  '1M': () => DateTime.now().minus({ months: 1 }),
  '3M': () => DateTime.now().minus({ months: 3 }),
  '1Y': () => DateTime.now().minus({ years: 1 }),
}

export const CATEGORIES = [
  'OpenMarketBuy',
  'OpenMarketSell',
  'OptionExercise',
  'Award',
  'Gift',
  'Other',
] as const

export type InsiderCategory = (typeof CATEGORIES)[number]

export const DEFAULT_CATEGORIES: Set<InsiderCategory> = new Set(['OpenMarketBuy', 'OpenMarketSell'])

export const FORM_TYPES = ['3', '4', '5'] as const
export type FormTypeBase = (typeof FORM_TYPES)[number]

export const DEFAULT_FORM_TYPES: Set<FormTypeBase> = new Set(['4'])

export const SENTIMENTS = ['All', 'Bullish', 'Bearish', 'Neutral'] as const
export type Sentiment = (typeof SENTIMENTS)[number]

const CLUSTER_WINDOW_DAYS = 14
const CLUSTER_MIN_INSIDERS = 3
const TOP_INSIDERS_LIMIT = 5
const NOTABLE_TRADES_LIMIT = 5

export interface TopInsider {
  cik: string
  name: string
  title: string
  buyValue: number
  sellValue: number
  tradeCount: number
}

export interface ClusterSignal {
  type: 'buy' | 'sell'
  insiderCount: number
  windowStart: string
  windowEnd: string
  totalValue: number
}

export interface NotableTrade {
  trade: InsiderTrade
  rank: number
}

export const CATEGORY_COLORS: Record<InsiderCategory, string> = {
  OpenMarketBuy: '#22C55E',
  OpenMarketSell: '#EF4444',
  OptionExercise: '#3B82F6',
  Award: '#9CA3AF',
  Gift: '#D1D5DB',
  Other: '#6B7280',
}

export function useInsiderData(symbol: Ref<string>, currency: Ref<string>, range: Ref<string>) {
  const { formatPrice, formatCompact, formatInteger, formatDate, formatPercent }
    = useFormatters()

  const tradeTo = computed(() => DateTime.now().toISODate()!)
  const tradeFrom = computed(() =>
    (INSIDER_RANGE_OFFSETS[range.value]?.() ?? DateTime.now().minus({ months: 3 })).toISODate()!,
  )

  const { data, error, status, refresh } = useLazyAPI<InsiderTrade[]>(
    () => `/stocks/${symbol.value}/insider-trading?from=${tradeFrom.value}&to=${tradeTo.value}`,
    { server: false },
  )
  const hasLoaded = useHasLoaded(status)

  const priceFrom = computed(() => DateTime.fromISO(tradeFrom.value).minus({ days: PRICE_PADDING_DAYS }).toISODate()!)
  const priceTo = computed(() => DateTime.fromISO(tradeTo.value).plus({ days: PRICE_PADDING_DAYS }).toISODate()!)
  const { sorted: historicalPrices, status: priceStatus }
    = useHistoricalPrice(symbol, priceFrom, priceTo)

  function toDateKey(raw: string): string {
    return DateTime.fromISO(raw).toISODate()!
  }

  const priceData = computed(() =>
    historicalPrices.value.map(p => ({ date: toDateKey(p.date), price: p.price })),
  )

  const priceMap = computed(() => new Map(priceData.value.map(p => [p.date, p.price])))

  function findNearestPrice(dateStr: string): number | null {
    const prices = priceData.value
    if (!prices.length) return null
    const target = DateTime.fromISO(dateStr)
    let lo = 0
    let hi = prices.length - 1
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2)
      if (DateTime.fromISO(prices[mid]!.date) < target) lo = mid + 1
      else hi = mid
    }
    const candidates = [prices[lo], prices[lo - 1]].filter(Boolean) as typeof prices
    let best = candidates[0]!
    for (const c of candidates) {
      const diffC = Math.abs(DateTime.fromISO(c.date).diff(target, 'days').days)
      const diffBest = Math.abs(DateTime.fromISO(best.date).diff(target, 'days').days)
      if (diffC < diffBest) best = c
    }
    return best.price
  }

  function resolveClose(tradeDate: string): number | null {
    const key = toDateKey(tradeDate)
    return priceMap.value.get(key) ?? findNearestPrice(key)
  }

  // Filters (FormType + Sentiment filter the data; category is handled by ECharts legend)
  const activeFormTypes = ref<Set<FormTypeBase>>(new Set(DEFAULT_FORM_TYPES))
  const activeSentiment = ref<Sentiment>('All')

  const filtered = computed(() => {
    if (!data.value) return []
    return data.value.filter(tr => {
      if (!activeFormTypes.value.has(tr.formTypeBase as FormTypeBase)) return false
      if (activeSentiment.value !== 'All' && tr.sentimentDirection !== activeSentiment.value) return false
      return true
    })
  })

  const closePriceCache = computed(() => {
    const map = new Map<number, number | null>()
    for (let i = 0; i < filtered.value.length; i++) {
      map.set(i, resolveClose(filtered.value[i]!.transactionDate))
    }
    return map
  })

  // Summary stats
  const summary = computed(() => {
    const trades = filtered.value
    let totalBuyValue = 0
    let totalSellValue = 0
    let buyCount = 0
    let sellCount = 0
    const insiders = new Set<string>()

    for (const tr of trades) {
      insiders.add(tr.reportingCik)
      if (tr.transactionCategory === 'OpenMarketBuy') {
        totalBuyValue += tr.transactionValue
        buyCount++
      } else if (tr.transactionCategory === 'OpenMarketSell') {
        totalSellValue += tr.transactionValue
        sellCount++
      }
    }

    return {
      totalTrades: trades.length,
      buyCount,
      sellCount,
      totalBuyValue,
      totalSellValue,
      netValue: totalBuyValue - totalSellValue,
      uniqueInsiders: insiders.size,
    }
  })

  // Top insiders — aggregated by reportingCik, sorted by total absolute value
  const topInsiders = computed<TopInsider[]>(() => {
    const map = new Map<string, TopInsider>()
    for (const tr of filtered.value) {
      let entry = map.get(tr.reportingCik)
      if (!entry) {
        entry = { cik: tr.reportingCik, name: tr.reportingName, title: tr.typeOfOwner, buyValue: 0, sellValue: 0, tradeCount: 0 }
        map.set(tr.reportingCik, entry)
      }
      entry.tradeCount++
      if (tr.transactionCategory === 'OpenMarketBuy') entry.buyValue += tr.transactionValue
      else if (tr.transactionCategory === 'OpenMarketSell') entry.sellValue += tr.transactionValue
    }
    return [...map.values()]
      .sort((a, b) => (b.buyValue + b.sellValue) - (a.buyValue + a.sellValue))
      .slice(0, TOP_INSIDERS_LIMIT)
  })

  // Cluster detection — 3+ unique insiders in same direction within 14-day window
  function detectCluster(category: 'OpenMarketBuy' | 'OpenMarketSell'): ClusterSignal | null {
    const trades = filtered.value
      .filter(tr => tr.transactionCategory === category)
      .sort((a, b) => a.transactionDate.localeCompare(b.transactionDate))

    if (trades.length < CLUSTER_MIN_INSIDERS) return null

    let bestInsiderCount = 0
    let bestStart = ''
    let bestEnd = ''
    let bestValue = 0

    for (let i = 0; i < trades.length; i++) {
      const windowStart = DateTime.fromISO(trades[i]!.transactionDate)
      const windowEnd = windowStart.plus({ days: CLUSTER_WINDOW_DAYS })
      const insiders = new Set<string>()
      let totalValue = 0

      for (let j = i; j < trades.length; j++) {
        const tradeDate = DateTime.fromISO(trades[j]!.transactionDate)
        if (tradeDate > windowEnd) break
        insiders.add(trades[j]!.reportingCik)
        totalValue += trades[j]!.transactionValue
      }

      if (insiders.size >= CLUSTER_MIN_INSIDERS && insiders.size > bestInsiderCount) {
        bestInsiderCount = insiders.size
        bestStart = trades[i]!.transactionDate
        // Find the last trade date within this window
        let lastDate = trades[i]!.transactionDate
        for (let j = i; j < trades.length; j++) {
          if (DateTime.fromISO(trades[j]!.transactionDate) > windowEnd) break
          lastDate = trades[j]!.transactionDate
        }
        bestEnd = lastDate
        bestValue = totalValue
      }
    }

    if (bestInsiderCount < CLUSTER_MIN_INSIDERS) return null
    return {
      type: category === 'OpenMarketBuy' ? 'buy' : 'sell',
      insiderCount: bestInsiderCount,
      windowStart: bestStart,
      windowEnd: bestEnd,
      totalValue: bestValue,
    }
  }

  const clusterSignals = computed<ClusterSignal[]>(() => {
    const signals: ClusterSignal[] = []
    const buyCluster = detectCluster('OpenMarketBuy')
    if (buyCluster) signals.push(buyCluster)
    const sellCluster = detectCluster('OpenMarketSell')
    if (sellCluster) signals.push(sellCluster)
    return signals
  })

  // Notable trades — top 10% by value, min 2× median, capped at 5
  const notableTrades = computed<NotableTrade[]>(() => {
    const trades = filtered.value
    if (trades.length < 3) return []

    const sorted = [...trades].sort((a, b) => b.transactionValue - a.transactionValue)
    const values = sorted.map(tr => tr.transactionValue)
    const median = values[Math.floor(values.length / 2)]!
    const threshold = median * 2
    const topCount = Math.max(1, Math.ceil(trades.length * 0.1))

    return sorted
      .slice(0, topCount)
      .filter(tr => tr.transactionValue >= threshold)
      .slice(0, NOTABLE_TRADES_LIMIT)
      .map((trade, i) => ({ trade, rank: i + 1 }))
  })

  return {
    data,
    filtered,
    error,
    status,
    refresh,
    hasLoaded,
    priceStatus,
    resolveClose,
    toDateKey,
    priceData,
    closePriceCache,
    summary,
    topInsiders,
    clusterSignals,
    notableTrades,
    activeFormTypes,
    activeSentiment,
    formatPrice,
    formatCompact,
    formatInteger,
    formatDate,
    formatPercent,
  }
}
