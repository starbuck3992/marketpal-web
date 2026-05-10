import {
  COMPARE_METRICS,
  LINE_STYLES,
  UNIT_LABELS,
  type CompareEndpoint,
  type CompareMetric,
  type CompareUnit,
} from '~/config/compareMetrics'

const LOWER_IS_BETTER = new Set(['pe', 'ps', 'pb', 'evEbitda'])

const METRIC_BY_KEY = new Map(COMPARE_METRICS.map(m => [m.key, m]))

interface FetchedRow {
  period: string
  fiscalYear: number
  reportedCurrency: string
  [field: string]: unknown
}

interface CacheEntry {
  rows: FetchedRow[]
  fields: Set<string>
}

interface PreparedSeries {
  sym: string
  symIdx: number
  mIdx: number
  metric: CompareMetric
  rawValues: (number | null)[]
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function groupByEndpoint(keys: string[]): Map<CompareEndpoint, CompareMetric[]> {
  const map = new Map<CompareEndpoint, CompareMetric[]>()
  for (const key of keys) {
    const metric = METRIC_BY_KEY.get(key)
    if (!metric) continue
    const arr = map.get(metric.endpoint)
    if (arr) arr.push(metric)
    else map.set(metric.endpoint, [metric])
  }
  return map
}

export function useCompareData(
  symbols: Ref<string[]>,
  metricKeys: Ref<string[]>,
  period: Ref<'FY' | 'quarter'>,
  mode: Ref<'absolute' | 'indexed'>,
) {
  const { $api } = useNuxtApp()
  const { segmentColors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
  const { formatCompact } = useFormatters()

  // ── State ──

  const cache = ref<Map<string, CacheEntry>>(new Map())
  const loading = ref(false)
  const error = ref<unknown>(null)
  const fetchLimit = computed(() => (period.value === 'quarter' ? 24 : 6))

  function key(sym: string, endpoint: string) {
    return `${sym}|${endpoint}|${period.value}`
  }

  // ── Fetching ──

  async function fetchAll() {
    if (!symbols.value.length || !metricKeys.value.length) return
    loading.value = true
    error.value = null

    const grouped = groupByEndpoint(metricKeys.value)
    const pending: {
      cacheKey: string
      requested: string[]
      promise: Promise<FetchedRow[] | null>
    }[] = []

    for (const sym of symbols.value) {
      for (const [endpoint, metrics] of grouped) {
        const k = key(sym, endpoint)
        const needed = [...new Set(metrics.map(m => m.field))]
        const entry = cache.value.get(k)
        if (entry && needed.every(f => entry.fields.has(f))) continue

        pending.push({
          cacheKey: k,
          requested: needed,
          promise: $api<FetchedRow[]>(`/stocks/${sym}/${endpoint}`, {
            params: { period: period.value, limit: fetchLimit.value, properties: needed },
          }).catch(() => null),
        })
      }
    }

    const results = await Promise.all(pending.map(p => p.promise))
    const updated = new Map(cache.value)
    let failures = 0

    for (let i = 0; i < pending.length; i++) {
      const rows = results[i]
      if (rows) {
        const prev = cache.value.get(pending[i]!.cacheKey)
        const fields = new Set(prev?.fields ?? [])
        for (const f of pending[i]!.requested) fields.add(f)
        updated.set(pending[i]!.cacheKey, { rows, fields })
      } else {
        failures++
      }
    }

    cache.value = updated
    if (failures > 0 && failures === pending.length) {
      error.value = new Error('All data fetches failed')
    }
    loading.value = false
  }

  function pruneCache() {
    const grouped = groupByEndpoint(metricKeys.value)
    const valid = new Set<string>()
    for (const sym of symbols.value) {
      for (const endpoint of grouped.keys()) valid.add(key(sym, endpoint))
    }
    const pruned = new Map<string, CacheEntry>()
    for (const [k, v] of cache.value) {
      if (valid.has(k)) pruned.set(k, v)
    }
    cache.value = pruned
  }

  watch(
    [symbols, metricKeys, period],
    () => {
      pruneCache()
      fetchAll()
    },
    { deep: true, immediate: true },
  )

  // ── Derived data ──

  function cachedRows(sym: string, endpoint: string): FetchedRow[] {
    return cache.value.get(key(sym, endpoint))?.rows ?? []
  }

  const currencyMap = computed(() => {
    const map = new Map<string, string>()
    for (const sym of symbols.value) {
      for (const endpoint of groupByEndpoint(metricKeys.value).keys()) {
        const rows = cachedRows(sym, endpoint)
        if (rows.length && rows[0]!.reportedCurrency) {
          map.set(sym, rows[0]!.reportedCurrency)
          break
        }
      }
    }
    return map
  })

  const uniqueCurrencies = computed(() => [...new Set(currencyMap.value.values())])

  const isMixedCurrency = computed(() => {
    const hasCurrency = metricKeys.value.some(k => {
      const u = METRIC_BY_KEY.get(k)?.unit
      return u === 'usd' || u === 'usd_ps'
    })
    return hasCurrency && uniqueCurrencies.value.length > 1
  })

  // ── X-axis (union of all years/periods) ──

  function toLabel(r: FetchedRow): string {
    return period.value === 'quarter'
      ? `${r.period} '${String(r.fiscalYear).slice(-2)}`
      : String(r.fiscalYear)
  }

  function toSortKey(r: FetchedRow): number {
    if (period.value === 'quarter') {
      const q = parseInt(String(r.period).replace(/\D/g, '')) || 0
      return r.fiscalYear * 10 + q
    }
    return r.fiscalYear
  }

  const xLabels = computed(() => {
    const entries = new Map<string, number>()
    for (const sym of symbols.value) {
      for (const endpoint of groupByEndpoint(metricKeys.value).keys()) {
        for (const r of cachedRows(sym, endpoint)) {
          const label = toLabel(r)
          if (!entries.has(label)) entries.set(label, toSortKey(r))
        }
      }
    }
    return [...entries.entries()].sort((a, b) => a[1] - b[1]).map(([l]) => l)
  })

  // ── Series preparation ──

  function alignToXAxis(rows: FetchedRow[], field: string): (number | null)[] {
    const map = new Map<string, number | null>()
    for (const r of rows) {
      const val = r[field]
      map.set(toLabel(r), val != null ? Number(val) : null)
    }
    return xLabels.value.map(label => map.get(label) ?? null)
  }

  function prepareSeries(): PreparedSeries[] {
    const result: PreparedSeries[] = []
    for (let symIdx = 0; symIdx < symbols.value.length; symIdx++) {
      const sym = symbols.value[symIdx]!
      for (let mIdx = 0; mIdx < metricKeys.value.length; mIdx++) {
        const metric = METRIC_BY_KEY.get(metricKeys.value[mIdx]!)
        if (!metric) continue
        const rows = cachedRows(sym, metric.endpoint)
        if (!rows.length) continue
        result.push({ sym, symIdx, mIdx, metric, rawValues: alignToXAxis(rows, metric.field) })
      }
    }
    return result
  }

  function yoyGrowth(raw: (number | null)[]): (number | null)[] {
    const lookback = period.value === 'quarter' ? 4 : 1
    return raw.map((v, i) => {
      if (i < lookback) return null
      const prev = raw[i - lookback]
      if (v == null || prev == null || prev === 0) return null
      return +((v - prev) / Math.abs(prev) * 100).toFixed(2)
    })
  }

  // ── Formatting ──

  const unitsInUse = computed<(CompareUnit | 'indexed')[]>(() => {
    if (mode.value === 'indexed') return ['indexed']
    const seen = new Set<CompareUnit>()
    for (const k of metricKeys.value) {
      const m = METRIC_BY_KEY.get(k)
      if (m) seen.add(m.unit)
    }
    return [...seen]
  })

  function formatAxis(value: number, unit: CompareUnit | 'indexed'): string {
    switch (unit) {
      case 'usd': return formatCompact(value) ?? ''
      case 'usd_ps': return value.toFixed(1)
      case 'percent': return `${(value * 100).toFixed(0)}%`
      case 'ratio': return value.toFixed(1)
      case 'indexed': return `${value > 0 ? '+' : ''}${value.toFixed(0)}%`
    }
  }

  function formatTooltip(raw: number | null, unit: CompareUnit, sym: string): string {
    if (raw == null) return '--'
    const ccy = currencyMap.value.get(sym) ?? ''
    switch (unit) {
      case 'usd': return ccy ? `${formatCompact(raw)} ${ccy}` : (formatCompact(raw) ?? '--')
      case 'usd_ps': return ccy ? `${raw.toFixed(2)} ${ccy}` : raw.toFixed(2)
      case 'percent': return `${(raw * 100).toFixed(1)}%`
      case 'ratio': return raw.toFixed(2)
    }
  }

  function yAxisName(unit: CompareUnit | 'indexed'): string {
    if (unit === 'indexed') return UNIT_LABELS.indexed.name
    if (unit === 'percent' || unit === 'ratio') return UNIT_LABELS[unit].name
    const cc = uniqueCurrencies.value
    if (cc.length === 1) return unit === 'usd_ps' ? `${cc[0]} / Share` : cc[0]!
    if (cc.length > 1) {
      const j = cc.join(' / ')
      return unit === 'usd_ps' ? `${j} / Share` : j
    }
    return UNIT_LABELS[unit].name
  }

  // ── Tooltip HTML builder ──

  function buildTooltipHtml(
    items: { data: number | null, color: string, seriesIndex: number, dataIndex: number }[],
    allSeries: Record<string, unknown>[],
    isIndexed: boolean,
    labels: string[],
  ): string {
    const idx = items[0]!.dataIndex
    let html = `<div style="font-size:11px;font-weight:600;margin-bottom:6px">${escapeHtml(labels[idx] ?? '')}</div>`

    const groups = new Map<string, { metricKey: string, values: { html: string, raw: number | null }[] }>()

    for (const item of items) {
      const s = allSeries[item.seriesIndex] as Record<string, unknown>
      if (!s) continue
      const unit = s._unit as CompareUnit
      const sym = s._symbol as string
      const mKey = s._metricKey as string
      const mLabel = s._metricLabel as string
      const raw = (s._rawValues as (number | null)[])?.[idx] ?? null
      const yoyVal = (s._yoyValues as (number | null)[])?.[idx] ?? null
      const formatted = isIndexed
        ? (yoyVal != null ? `${yoyVal > 0 ? '+' : ''}${yoyVal.toFixed(1)}%` : '--')
        : formatTooltip(raw, unit, sym)

      if (!groups.has(mLabel)) groups.set(mLabel, { metricKey: mKey, values: [] })
      const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${item.color};margin-right:6px"></span>`
      groups.get(mLabel)!.values.push({
        html: `${dot}<span style="flex:1">${escapeHtml(sym)}</span><span style="font-weight:600">${escapeHtml(formatted)}</span>`,
        raw: isIndexed ? yoyVal : raw,
      })
    }

    for (const [label, group] of groups) {
      const nums = group.values.map(v => v.raw).filter((v): v is number => v != null)
      let best: number | null = null
      let worst: number | null = null
      if (nums.length > 1) {
        const flip = LOWER_IS_BETTER.has(group.metricKey)
        best = flip ? Math.min(...nums) : Math.max(...nums)
        worst = flip ? Math.max(...nums) : Math.min(...nums)
      }

      html += `<div style="font-size:10px;color:#888;margin:6px 0 2px">${escapeHtml(label)}</div>`
      for (const v of group.values) {
        let bg = ''
        if (best != null && worst != null && v.raw != null) {
          if (v.raw === best) bg = 'background:rgba(16,185,129,0.1);'
          else if (v.raw === worst) bg = 'background:rgba(239,68,68,0.1);'
        }
        html += `<div style="display:flex;align-items:center;gap:2px;padding:2px 4px;border-radius:4px;font-size:11px;${bg}">${v.html}</div>`
      }
    }
    return html
  }

  // ── Chart option ──

  const chartOption = computed<ECOption>(() => {
    if (!xLabels.value.length) return {}

    const isIndexed = mode.value === 'indexed'
    const units = unitsInUse.value
    const prepared = prepareSeries()
    if (!prepared.length) return {}

    // In YoY mode, trim the lookback periods (always null — no previous to compare)
    const lookback = period.value === 'quarter' ? 4 : 1
    const displayLabels = isIndexed ? xLabels.value.slice(lookback) : xLabels.value
    if (isIndexed && !displayLabels.length) return {}

    const allSeries: Record<string, unknown>[] = []
    let isFirst = true

    for (const { sym, symIdx, mIdx, metric, rawValues } of prepared) {
      const color = segmentColors[symIdx % segmentColors.length]!
      const yoy = yoyGrowth(rawValues)
      const plotValues = isIndexed ? yoy.slice(lookback) : rawValues

      const ccy = currencyMap.value.get(sym) ?? ''
      const showCcy = !isIndexed && (metric.unit === 'usd' || metric.unit === 'usd_ps') && ccy

      const series: Record<string, unknown> = {
        name: showCcy ? `${sym} · ${metric.label} (${ccy})` : `${sym} · ${metric.label}`,
        type: 'line',
        yAxisIndex: isIndexed ? 0 : units.indexOf(metric.unit),
        symbol: 'circle',
        symbolSize: 4,
        smooth: true,
        lineStyle: { width: 1.8, color, type: LINE_STYLES[mIdx % LINE_STYLES.length]! },
        itemStyle: { color },
        emphasis: { focus: 'series', lineStyle: { width: 2.6 } },
        data: plotValues,
        _rawValues: isIndexed ? rawValues.slice(lookback) : rawValues,
        _yoyValues: isIndexed ? plotValues : null,
        _unit: metric.unit,
        _symbol: sym,
        _metricKey: metric.key,
        _metricLabel: metric.label,
      }

      if (isIndexed && isFirst) {
        series.markLine = {
          silent: true,
          symbol: 'none',
          lineStyle: { color: splitColor.value, type: 'solid', width: 1 },
          label: { show: true, position: 'insideEndTop', color: axisColor.value, fontSize: 9, formatter: '0%' },
          data: [{ yAxis: 0 }],
        }
      }
      isFirst = false
      allSeries.push(series)
    }

    const yAxis = units.map((unit, i) => ({
      type: 'value',
      scale: true,
      position: i % 2 === 1 ? 'right' : 'left',
      offset: Math.floor(i / 2) * 60,
      name: yAxisName(unit),
      nameLocation: 'end',
      nameGap: 14,
      nameTextStyle: { color: axisColor.value, fontSize: 9 },
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { fontSize: 10, color: axisColor.value, formatter: (v: number) => formatAxis(v, unit) },
      splitLine: { show: i === 0, lineStyle: { color: splitColor.value } },
    }))

    const leftCount = units.filter((_, i) => i % 2 === 0).length
    const rightCount = units.filter((_, i) => i % 2 === 1).length

    return {
      grid: { left: 20 + leftCount * 60, right: 16 + rightCount * 60, top: 64, bottom: 70 },
      toolbox: {
        top: 28, right: 4,
        feature: { saveAsImage: { title: 'Save', pixelRatio: 2, name: `compare-${symbols.value.join('-')}` } },
        iconStyle: { borderColor: axisColor.value },
        emphasis: { iconStyle: { borderColor: axisColor.value } },
        itemSize: 13, itemGap: 10,
      },
      legend: {
        top: 4, left: 'center', type: 'scroll',
        textStyle: { fontSize: 10, color: axisColor.value },
        itemWidth: 18, itemHeight: 2, itemGap: 14,
      },
      tooltip: {
        trigger: 'axis', confine: true,
        axisPointer: { type: 'cross', lineStyle: { color: splitColor.value, type: 'dashed' }, crossStyle: { color: splitColor.value } },
        formatter: (params: unknown) => {
          if (!Array.isArray(params) || !params.length) return ''
          const items = params as { data: number | null, color: string, seriesIndex: number, dataIndex: number }[]
          return buildTooltipHtml(items, allSeries, isIndexed, displayLabels)
        },
      },
      xAxis: {
        type: 'category', data: displayLabels, boundaryGap: false,
        axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { fontSize: 10, color: axisColor.value },
      },
      yAxis,
      dataZoom: [
        { type: 'inside', start: 0, end: 100 },
        { type: 'slider', start: 0, end: 100, height: 24, bottom: 12, borderColor: splitColor.value, textStyle: { fontSize: 9, color: axisColor.value } },
      ],
      series: allSeries,
      animation: true,
      animationDuration: 400,
    }
  })

  const hasData = computed(() => {
    const opt = chartOption.value as Record<string, unknown>
    return opt && 'series' in opt && Array.isArray(opt.series) && opt.series.length > 0
  })

  return { loading, error, chartOption, hasData, fetchAll, isMixedCurrency, uniqueCurrencies }
}
