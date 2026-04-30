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

export const DEFAULT_CATEGORIES: Set<InsiderCategory> = new Set([
  'OpenMarketBuy',
  'OpenMarketSell',
])

export const FORM_TYPES = ['3', '4', '5'] as const
export type FormTypeBase = (typeof FORM_TYPES)[number]

export const DEFAULT_FORM_TYPES: Set<FormTypeBase> = new Set(['4'])

export const SENTIMENTS = ['All', 'Bullish', 'Bearish', 'Neutral'] as const
export type Sentiment = (typeof SENTIMENTS)[number]

const TOP_INSIDERS_LIMIT = 5
const NOTABLE_TRADES_LIMIT = 10

export interface TopInsider {
  cik: string
  name: string
  title: string
  buyPct: number
  sellPct: number
  tradeCount: number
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

export function useInsiderData(
  symbol: Ref<string>,
  currency: Ref<string>,
  range: Ref<string>,
) {
  const {
    formatPrice,
    formatCompact,
    formatInteger,
    formatDate,
    formatPercent,
  } = useFormatters()

  const tradeTo = computed(() => DateTime.now().toISODate()!)
  const tradeFrom = computed(
    () =>
      (
        INSIDER_RANGE_OFFSETS[range.value]?.()
        ?? DateTime.now().minus({ months: 3 })
      ).toISODate()!,
  )

  const { data, error, status, refresh } = useLazyAPI<InsiderTrade[]>(
    () =>
      `/stocks/${symbol.value}/insider-trading?from=${tradeFrom.value}&to=${tradeTo.value}`,
    { server: false },
  )
  const hasLoaded = useHasLoaded(status)

  const priceFrom = computed(
    () =>
      DateTime.fromISO(tradeFrom.value)
        .minus({ days: PRICE_PADDING_DAYS })
        .toISODate()!,
  )
  const priceTo = computed(
    () =>
      DateTime.fromISO(tradeTo.value)
        .plus({ days: PRICE_PADDING_DAYS })
        .toISODate()!,
  )
  const { sorted: historicalPrices, status: priceStatus } = useHistoricalPrice(
    symbol,
    priceFrom,
    priceTo,
  )

  function toDateKey(raw: string): string {
    return DateTime.fromISO(raw).toISODate()!
  }

  const priceData = computed(() =>
    historicalPrices.value.map(p => ({
      date: toDateKey(p.date),
      price: p.price,
    })),
  )

  const priceMap = computed(
    () => new Map(priceData.value.map(p => [p.date, p.price])),
  )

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
    const candidates = [prices[lo], prices[lo - 1]].filter(
      Boolean,
    ) as typeof prices
    let best = candidates[0]!
    for (const c of candidates) {
      const diffC = Math.abs(
        DateTime.fromISO(c.date).diff(target, 'days').days,
      )
      const diffBest = Math.abs(
        DateTime.fromISO(best.date).diff(target, 'days').days,
      )
      if (diffC < diffBest) best = c
    }
    return best.price
  }

  function resolveClose(tradeDate: string): number | null {
    const key = toDateKey(tradeDate)
    return priceMap.value.get(key) ?? findNearestPrice(key)
  }

  // Filters
  const activeFormTypes = ref<Set<FormTypeBase>>(new Set(DEFAULT_FORM_TYPES))
  const activeCategories = ref<Set<InsiderCategory>>(
    new Set(DEFAULT_CATEGORIES),
  )
  const activeSentiment = ref<Sentiment>('All')

  // filtered = form type + sentiment only (used by cards, table, top insiders, notable trades)
  const filtered = computed(() => {
    if (!data.value) return []
    return data.value.filter(tr => {
      if (!activeFormTypes.value.has(tr.formTypeBase as FormTypeBase))
        return false
      if (
        activeSentiment.value !== 'All'
        && tr.sentimentDirection !== activeSentiment.value
      )
        return false
      return true
    })
  })

  // filteredForChart = filtered + category filter (only affects chart dots)
  const filteredForChart = computed(() =>
    filtered.value.filter(tr =>
      activeCategories.value.has(tr.transactionCategory as InsiderCategory),
    ),
  )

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

  // Top insiders — aggregated by reportingCik, buy/sell as % of total volume
  const topInsiders = computed<TopInsider[]>(() => {
    const map = new Map<
      string,
      {
        cik: string
        name: string
        title: string
        buyValue: number
        sellValue: number
        tradeCount: number
      }
    >()
    for (const tr of filtered.value) {
      let entry = map.get(tr.reportingCik)
      if (!entry) {
        entry = {
          cik: tr.reportingCik,
          name: tr.reportingName,
          title: tr.typeOfOwner,
          buyValue: 0,
          sellValue: 0,
          tradeCount: 0,
        }
        map.set(tr.reportingCik, entry)
      }
      entry.tradeCount++
      if (tr.transactionCategory === 'OpenMarketBuy')
        entry.buyValue += tr.transactionValue
      else if (tr.transactionCategory === 'OpenMarketSell')
        entry.sellValue += tr.transactionValue
    }

    const totalVolume
      = summary.value.totalBuyValue + summary.value.totalSellValue
    return [...map.values()]
      .sort((a, b) => b.buyValue + b.sellValue - (a.buyValue + a.sellValue))
      .slice(0, TOP_INSIDERS_LIMIT)
      .map(e => ({
        cik: e.cik,
        name: e.name,
        title: e.title,
        buyPct: totalVolume > 0 ? (e.buyValue / totalVolume) * 100 : 0,
        sellPct: totalVolume > 0 ? (e.sellValue / totalVolume) * 100 : 0,
        tradeCount: e.tradeCount,
      }))
  })

  // Notable trades — top 10% by value, min 2× median, capped at 10
  const notableTrades = computed<NotableTrade[]>(() => {
    const trades = filtered.value
    if (trades.length < 3) return []

    const sorted = [...trades].sort(
      (a, b) => b.transactionValue - a.transactionValue,
    )
    const values = sorted.map(tr => tr.transactionValue)
    const median = values[Math.floor(values.length / 2)]!
    const threshold = median * 2
    const topCount = Math.max(1, Math.ceil(trades.length * 0.1))

    return sorted
      .slice(0, topCount)
      .filter(tr => tr.transactionValue >= threshold)
      .slice(0, NOTABLE_TRADES_LIMIT)
      .sort(
        (a, b) =>
          Math.abs(b.percentageOfHoldings ?? 0)
          - Math.abs(a.percentageOfHoldings ?? 0),
      )
      .map((trade, i) => ({ trade, rank: i + 1 }))
  })

  return {
    data,
    filtered,
    filteredForChart,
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
    notableTrades,
    activeFormTypes,
    activeCategories,
    activeSentiment,
    formatPrice,
    formatCompact,
    formatInteger,
    formatDate,
    formatPercent,
  }
}
