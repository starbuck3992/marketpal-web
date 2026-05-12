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
  byYear: Record<string, number>
}

function fetchSegmentation<T extends SegData>(
  endpoint: string,
  symbol: Ref<string>,
  period: Ref<FinancialPeriod>,
) {
  const apiPeriod = computed(() =>
    period.value === 'FY' ? 'annual' : 'quarter',
  )
  const fiscalYearFrom = computed(() => new Date().getFullYear() - 5)

  const { data, error, status, refresh } = useLazyAPI<T[]>(
    () =>
      `/stocks/${symbol.value}/${endpoint}?period=${apiPeriod.value}&fiscalYearFrom=${fiscalYearFrom.value}`,
    { server: false },
  )

  const sorted = computed(() => [...(data.value ?? [])].reverse())
  return { data, error, status, refresh, sorted }
}

function buildSegmentRows(items: SegData[], period: FinancialPeriod): SegmentRow[] {
  if (items.length === 0) return []
  const latestItem = items[items.length - 1]
  const prevItem = items.length >= 2 ? items[items.length - 2] : undefined
  if (!latestItem) return []
  const latest = latestItem.segments
  const prev = prevItem?.segments ?? null
  const total = Object.values(latest).reduce((a, b) => a + b, 0)

  const history: Record<string, Record<string, number>> = {}
  for (const item of items) {
    const label = xLabel(item, period)
    for (const [name, value] of Object.entries(item.segments)) {
      history[name] ??= {}
      history[name]![label] = value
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

function toStackedData(items: SegData[], period: FinancialPeriod) {
  return items.map(d => ({ year: xLabel(d, period), ...d.segments }))
}

function xLabel(d: SegData, period: FinancialPeriod) {
  if (period === 'quarter')
    return `${d.period} '${String(d.fiscalYear).slice(-2)}`
  return String(d.fiscalYear)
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
  allKeys: string[]
  years: string[]
  rows: SegmentRow[]
  stackedData: Record<string, unknown>[]
  rawStacked: Record<string, unknown>[]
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
    const rawStacked = toStackedData(items, period.value)
    const { keys, data: stacked } = groupSmallSegments(rawStacked, allKeys, otherLabel.value)
    return {
      keys,
      allKeys,
      years: items.map(d => xLabel(d, period.value)),
      rows: buildSegmentRows(items, period.value),
      stackedData: stacked,
      rawStacked,
    }
  })

  const geoData = computed<SegmentDataSet>(() => {
    const items = geo.sorted.value
    const allKeys = collectKeys(items)
    const rawStacked = toStackedData(items, period.value)
    const { keys, data: stacked } = groupSmallSegments(rawStacked, allKeys, otherLabel.value)
    return {
      keys,
      allKeys,
      years: items.map(d => xLabel(d, period.value)),
      rows: buildSegmentRows(items, period.value),
      stackedData: stacked,
      rawStacked,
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
