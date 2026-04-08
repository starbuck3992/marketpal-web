import type {
  RevenueProductSegmentation,
  RevenueGeographicSegmentation,
} from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

type SegData = RevenueProductSegmentation | RevenueGeographicSegmentation

export interface SegmentRow {
  name: string
  value: number
  pct: number
  yoy: number
  byYear: Record<number, number>
}

function fetchSegmentation<T extends SegData>(
  endpoint: string,
  symbol: Ref<string>,
  period: Ref<FinancialPeriod>,
) {
  const apiPeriod = computed(() =>
    period.value === 'FY' ? 'annual' : 'quarter',
  )
  const fetchLimit = computed(() => (period.value === 'quarter' ? 20 : 10))

  const { data, error, status, refresh } = useLazyAPI<T[]>(
    () =>
      `/stocks/${symbol.value}/${endpoint}?period=${apiPeriod.value}&limit=${fetchLimit.value}`,
    { server: false },
  )

  const sorted = computed(() => [...(data.value ?? [])].reverse())
  return { data, error, status, refresh, sorted }
}

function buildSegmentRows(items: SegData[]): SegmentRow[] {
  if (items.length === 0) return []
  const latestItem = items[items.length - 1]
  const prevItem = items.length >= 2 ? items[items.length - 2] : undefined
  if (!latestItem) return []
  const latest = latestItem.segments
  const prev = prevItem?.segments ?? null
  const total = Object.values(latest).reduce((a, b) => a + b, 0)

  const history: Record<string, Record<number, number>> = {}
  for (const item of items) {
    for (const [name, value] of Object.entries(item.segments)) {
      history[name] ??= {}
      history[name]![item.fiscalYear] = value
    }
  }

  return Object.entries(latest)
    .map(([name, value]) => ({
      name,
      value,
      pct: total ? (value / total) * 100 : 0,
      yoy: prev?.[name] ? ((value - prev[name]!) / prev[name]!) * 100 : 0,
      byYear: history[name] ?? {},
    }))
    .sort((a, b) => b.value - a.value)
}

function collectKeys(items: SegData[]): string[] {
  const set = new Set<string>()
  for (const d of items) for (const k of Object.keys(d.segments)) set.add(k)
  return Array.from(set)
}

function toStackedData(items: SegData[]) {
  return items.map(d => ({ year: String(d.fiscalYear), ...d.segments }))
}

export function toPctStacked(data: Record<string, unknown>[], keys: string[]) {
  return data.map(row => {
    const total = keys.reduce((sum, k) => sum + (Number(row[k]) || 0), 0)
    const pctRow: Record<string, unknown> = { year: row.year }
    for (const k of keys)
      pctRow[k] = total ? (Number(row[k]) / total) * 100 : 0
    return pctRow
  })
}

export function toGrowthData(data: Record<string, unknown>[], keys: string[]) {
  return data.map((row, i) => {
    const growthRow: Record<string, unknown> = { year: row.year }
    if (i > 0) {
      const prev = data[i - 1]!
      for (const k of keys) {
        const cur = Number(row[k]) || 0
        const prv = Number(prev[k]) || 0
        growthRow[k] = prv ? ((cur - prv) / Math.abs(prv)) * 100 : null
      }
    }
    return growthRow
  })
}

const MAX_CHART_SEGMENTS = 4

function groupSmallSegments(
  stacked: Record<string, unknown>[],
  allKeys: string[],
  otherLabel: string,
): { keys: string[], data: Record<string, unknown>[] } {
  if (allKeys.length <= MAX_CHART_SEGMENTS) return { keys: allKeys, data: stacked }

  const totals = new Map<string, number>()
  for (const key of allKeys) {
    const sum = stacked.reduce((acc, row) => acc + (Number(row[key]) || 0), 0)
    totals.set(key, sum)
  }
  const sorted = [...totals.entries()].sort((a, b) => b[1] - a[1])
  const topKeys = sorted.slice(0, MAX_CHART_SEGMENTS).map(([k]) => k)
  const otherKeys = sorted.slice(MAX_CHART_SEGMENTS).map(([k]) => k)

  const grouped = stacked.map(row => {
    const newRow: Record<string, unknown> = { year: row.year }
    for (const k of topKeys) newRow[k] = row[k]
    newRow[otherLabel] = otherKeys.reduce((sum, k) => sum + (Number(row[k]) || 0), 0)
    return newRow
  })

  return { keys: [...topKeys, otherLabel], data: grouped }
}

export interface SegmentDataSet {
  keys: string[]
  years: number[]
  rows: SegmentRow[]
  stackedData: Record<string, unknown>[]
  growthData: Record<string, unknown>[]
}

export function useSegmentationData(
  symbol: Ref<string>,
  stockCurrency: Ref<string>,
  period: Ref<FinancialPeriod>,
) {
  const { t } = useI18n()

  const product = fetchSegmentation<RevenueProductSegmentation>(
    'revenue-product-segmentation',
    symbol,
    period,
  )
  const geo = fetchSegmentation<RevenueGeographicSegmentation>(
    'revenue-geographic-segmentation',
    symbol,
    period,
  )

  const status = computed(() => {
    if (product.status.value === 'pending' || geo.status.value === 'pending')
      return 'pending'
    if (product.status.value === 'idle' || geo.status.value === 'idle')
      return 'idle'
    if (product.status.value === 'error' || geo.status.value === 'error')
      return 'error'
    return 'success'
  })
  const error = computed(() => product.error.value || geo.error.value)
  const refresh = () => Promise.all([product.refresh(), geo.refresh()])
  const hasData = computed(
    () => product.sorted.value.length > 0 || geo.sorted.value.length > 0,
  )

  const currency = computed(
    () =>
      product.sorted.value[0]?.reportedCurrency
      ?? geo.sorted.value[0]?.reportedCurrency
      ?? stockCurrency.value,
  )

  const otherLabel = computed(() => t('stockDetail.segmentation.other'))

  const productData = computed<SegmentDataSet>(() => {
    const items = product.sorted.value
    const allKeys = collectKeys(items)
    const rawStacked = toStackedData(items)
    const { keys, data: stacked } = groupSmallSegments(rawStacked, allKeys, otherLabel.value)
    return {
      keys,
      years: items.map(d => d.fiscalYear),
      rows: buildSegmentRows(items),
      stackedData: stacked,
      growthData: toGrowthData(stacked, keys),
    }
  })

  const geoData = computed<SegmentDataSet>(() => {
    const items = geo.sorted.value
    const allKeys = collectKeys(items)
    const rawStacked = toStackedData(items)
    const { keys, data: stacked } = groupSmallSegments(rawStacked, allKeys, otherLabel.value)
    return {
      keys,
      years: items.map(d => d.fiscalYear),
      rows: buildSegmentRows(items),
      stackedData: stacked,
      growthData: toGrowthData(stacked, keys),
    }
  })

  return {
    status,
    error,
    refresh,
    hasData,
    currency,
    product: productData,
    geo: geoData,
  }
}
