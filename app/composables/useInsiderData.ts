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

export interface TxTypeConfig {
  label: string
  icon: string
}

export function useInsiderData(symbol: Ref<string>, currency: Ref<string>, range: Ref<string>) {
  const { t } = useI18n()
  const { formatPrice, formatCompact, formatInteger, formatDate, formatPercent, czPlural }
    = useFormatters()

  const txTypeMap: Record<string, TxTypeConfig> = {
    'P-Purchase': { label: t('stockDetail.insiders.txPurchase'), icon: 'i-lucide-shopping-cart' },
    'S-Sale': { label: t('stockDetail.insiders.txSale'), icon: 'i-lucide-banknote' },
    'A-Award': { label: t('stockDetail.insiders.txAward'), icon: 'i-lucide-award' },
    'G-Gift': { label: t('stockDetail.insiders.txGift'), icon: 'i-lucide-gift' },
    'M-Exempt': { label: t('stockDetail.insiders.txExercise'), icon: 'i-lucide-zap' },
    'F-Tax': { label: t('stockDetail.insiders.txTax'), icon: 'i-lucide-receipt' },
    'C-Conversion': { label: t('stockDetail.insiders.txConversion'), icon: 'i-lucide-repeat' },
    'X-Exercise': { label: t('stockDetail.insiders.txExercise'), icon: 'i-lucide-zap' },
    'W-Will': { label: t('stockDetail.insiders.txWill'), icon: 'i-lucide-scroll-text' },
  }

  function getTxType(raw: string): TxTypeConfig {
    return txTypeMap[raw] ?? { label: raw || t('stockDetail.insiders.txOther'), icon: 'i-lucide-circle-dot' }
  }

  function isBuy(tr: InsiderTrade): boolean {
    return tr.acquisitionOrDisposition === 'A'
  }

  // securitiesOwned is the post-transaction count, so we reverse-engineer the "before" count
  function pctOfHoldings(tr: InsiderTrade): number | null {
    if (!tr.securitiesTransacted || !tr.securitiesOwned) return null
    const before = isBuy(tr)
      ? tr.securitiesOwned - tr.securitiesTransacted
      : tr.securitiesOwned + tr.securitiesTransacted
    if (before <= 0) return null
    return (tr.securitiesTransacted / before) * 100
  }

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

  const pctHoldingsCache = computed(() => {
    const map = new Map<number, number | null>()
    for (let i = 0; i < (data.value?.length ?? 0); i++) {
      map.set(i, pctOfHoldings(data.value![i]!))
    }
    return map
  })

  const closePriceCache = computed(() => {
    const map = new Map<number, number | null>()
    for (let i = 0; i < (data.value?.length ?? 0); i++) {
      map.set(i, resolveClose(data.value![i]!.transactionDate))
    }
    return map
  })

  const buyCount = computed(
    () => data.value?.filter(tr => tr.acquisitionOrDisposition === 'A').length ?? 0,
  )
  const sellCount = computed(
    () => data.value?.filter(tr => tr.acquisitionOrDisposition === 'D').length ?? 0,
  )

  const buyLabel = computed(
    () => `${buyCount.value} ${czPlural(buyCount.value, t('stockDetail.insiders.buySingular'), t('stockDetail.insiders.buyFew'), t('stockDetail.insiders.buyMany'))}`,
  )
  const sellLabel = computed(
    () => `${sellCount.value} ${czPlural(sellCount.value, t('stockDetail.insiders.sellSingular'), t('stockDetail.insiders.sellFew'), t('stockDetail.insiders.sellMany'))}`,
  )

  const txTypeSummary = computed(() => {
    const counts: Record<string, number> = {}
    for (const tr of data.value ?? []) {
      const type = tr.transactionType
      if (type && type !== 'P-Purchase' && type !== 'S-Sale')
        counts[type] = (counts[type] ?? 0) + 1
    }
    return Object.entries(counts)
      .map(([type, count]) => ({ type, count, ...getTxType(type) }))
      .sort((a, b) => b.count - a.count)
  })

  return {
    data,
    error,
    status,
    refresh,
    hasLoaded,
    priceStatus,
    isBuy,
    pctOfHoldings,
    getTxType,
    resolveClose,
    toDateKey,
    priceData,
    pctHoldingsCache,
    closePriceCache,
    buyLabel,
    sellLabel,
    txTypeSummary,
    formatPrice,
    formatCompact,
    formatInteger,
    formatDate,
    formatPercent,
  }
}
