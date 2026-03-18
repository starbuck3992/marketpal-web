import type { RevenueProductSegmentation, RevenueGeographicSegmentation } from '~/types/api-models'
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
  const config = useRuntimeConfig()
  const apiPeriod = computed(() => (period.value === 'FY' ? 'annual' : 'quarter'))
  const fetchLimit = computed(() => (period.value === 'quarter' ? 20 : 10))
  const key = computed(() => `${endpoint}-${symbol.value}-${apiPeriod.value}`)

  const { data, error, status, refresh } = useLazyFetch<T[]>(
    () => `/stocks/${symbol.value}/${endpoint}?period=${apiPeriod.value}&limit=${fetchLimit.value}`,
    {
      baseURL: config.public.apiBase,
      server: false,
      key: key.value,
      getCachedData: (k, nuxtApp) => nuxtApp.payload.data[k] ?? nuxtApp.static.data[k],
    },
  )

  const sorted = computed(() => (data.value ?? []).toReversed())
  return { data, error, status, refresh, sorted }
}

function buildSegmentRows(items: SegData[]): SegmentRow[] {
  if (items.length === 0) return []
  const latest = items[items.length - 1]!.segments
  const prev = items.length >= 2 ? items[items.length - 2]!.segments : null
  const total = Object.values(latest).reduce((a, b) => a + b, 0)

  // Build history lookup once: { segmentName: { 2020: 123, 2021: 456 } }
  const history: Record<string, Record<number, number>> = {}
  for (const item of items) {
    for (const [name, value] of Object.entries(item.segments)) {
      history[name] ??= {}
      history[name][item.fiscalYear] = value
    }
  }

  return Object.entries(latest)
    .map(([name, value]) => ({
      name,
      value,
      pct: total ? (value / total) * 100 : 0,
      yoy: prev?.[name] ? ((value - prev[name]) / prev[name]) * 100 : 0,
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
    for (const k of keys) pctRow[k] = total ? (Number(row[k]) / total) * 100 : 0
    return pctRow
  })
}

export interface SegmentDataSet {
  keys: string[]
  years: number[]
  rows: SegmentRow[]
  stackedData: Record<string, unknown>[]
}

export function useSegmentationData(
  symbol: Ref<string>,
  stockCurrency: Ref<string>,
  period: Ref<FinancialPeriod>,
) {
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
    if (product.status.value === 'pending' || geo.status.value === 'pending') return 'pending'
    if (product.status.value === 'idle' || geo.status.value === 'idle') return 'idle'
    if (product.status.value === 'error' || geo.status.value === 'error') return 'error'
    return 'success'
  })
  const error = computed(() => product.error.value || geo.error.value)
  const refresh = () => Promise.all([product.refresh(), geo.refresh()])
  const hasData = computed(() => product.sorted.value.length > 0 || geo.sorted.value.length > 0)

  const currency = computed(
    () =>
      product.sorted.value[0]?.reportedCurrency
      ?? geo.sorted.value[0]?.reportedCurrency
      ?? stockCurrency.value,
  )

  const productData = computed<SegmentDataSet>(() => {
    const items = product.sorted.value
    return {
      keys: collectKeys(items),
      years: items.map(d => d.fiscalYear),
      rows: buildSegmentRows(items),
      stackedData: toStackedData(items),
    }
  })

  const geoData = computed<SegmentDataSet>(() => {
    const items = geo.sorted.value
    return {
      keys: collectKeys(items),
      years: items.map(d => d.fiscalYear),
      rows: buildSegmentRows(items),
      stackedData: toStackedData(items),
    }
  })

  return { status, error, refresh, hasData, currency, product: productData, geo: geoData }
}
