import type { AnalystEstimate } from '~/types/api-models'
import {
  COMPARE_METRICS,
  LINE_STYLES,
  UNIT_LABELS,
  type CompareEndpoint,
  type CompareMetric,
  type CompareUnit,
} from '~/config/compareMetrics'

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
  yoyValues: (number | null)[]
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
  showEstimates: Ref<boolean>,
) {
  const { $api } = useNuxtApp()
  const { segmentColors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
  const { formatCompact } = useFormatters()
  const { t } = useI18n()

  // ── State ──

  const cache = ref<Map<string, CacheEntry>>(new Map())
  const estimateCache = ref<Map<string, AnalystEstimate[]>>(new Map())
  const loading = ref(false)
  const error = ref<unknown>(null)
  const fiscalYearFrom = computed(() => new Date().getFullYear() - 5)

  function key(sym: string, endpoint: string) {
    return `${sym}|${endpoint}|${period.value}`
  }

  function estKey(sym: string) {
    return `${sym}|analyst-estimates|${period.value}`
  }

  // ── Do selected metrics have any estimate fields? ──

  const hasEstimateMetrics = computed(() =>
    metricKeys.value.some(k => METRIC_BY_KEY.get(k)?.estimateField),
  )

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
        const needed = [...new Set(metrics.flatMap(m => [m.field, m.yoyField]))]
        const entry = cache.value.get(k)
        if (entry && needed.every(f => entry.fields.has(f))) continue

        pending.push({
          cacheKey: k,
          requested: needed,
          promise: $api<FetchedRow[]>(`/stocks/${sym}/${endpoint}`, {
            params: { period: period.value, fiscalYearFrom: fiscalYearFrom.value, properties: needed },
          }).catch(() => null),
        })
      }
    }

    // Fetch estimates if toggle is on and any selected metric has estimates
    const estPending: { sym: string, promise: Promise<AnalystEstimate[] | null> }[] = []
    if (showEstimates.value && hasEstimateMetrics.value && mode.value !== 'indexed') {
      for (const sym of symbols.value) {
        if (estimateCache.value.has(estKey(sym))) continue
        estPending.push({
          sym,
          promise: $api<AnalystEstimate[]>(`/stocks/${sym}/analyst-estimates`, {
            params: { period: period.value, fiscalYearFrom: fiscalYearFrom.value },
          }).catch(() => null),
        })
      }
    }

    const [results, estResults] = await Promise.all([
      Promise.all(pending.map(p => p.promise)),
      Promise.all(estPending.map(p => p.promise)),
    ])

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

    // Store estimate results
    const updatedEst = new Map(estimateCache.value)
    for (let i = 0; i < estPending.length; i++) {
      const rows = estResults[i]
      if (rows) updatedEst.set(estKey(estPending[i]!.sym), rows)
    }
    estimateCache.value = updatedEst

    if (failures > 0 && failures === pending.length) {
      error.value = new Error('All data fetches failed')
    }
    loading.value = false
  }

  function pruneCache() {
    const grouped = groupByEndpoint(metricKeys.value)
    const valid = new Set<string>()
    const validEst = new Set<string>()
    for (const sym of symbols.value) {
      for (const endpoint of grouped.keys()) valid.add(key(sym, endpoint))
      validEst.add(estKey(sym))
    }
    const pruned = new Map<string, CacheEntry>()
    for (const [k, v] of cache.value) {
      if (valid.has(k)) pruned.set(k, v)
    }
    cache.value = pruned

    const prunedEst = new Map<string, AnalystEstimate[]>()
    for (const [k, v] of estimateCache.value) {
      if (validEst.has(k)) prunedEst.set(k, v)
    }
    estimateCache.value = prunedEst
  }

  watch(
    [symbols, metricKeys, period, showEstimates, mode],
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

  function toLabel(r: { period: string, fiscalYear: number }): string {
    return period.value === 'quarter'
      ? `${r.period} '${String(r.fiscalYear).slice(-2)}`
      : String(r.fiscalYear)
  }

  function toEstLabel(r: { period: string, fiscalYear: number }): string {
    return period.value === 'quarter'
      ? `${r.period} '${String(r.fiscalYear).slice(-2)} E`
      : `${r.fiscalYear} E`
  }

  function toSortKey(r: { period: string, fiscalYear: number }): number {
    if (period.value === 'quarter') {
      const q = parseInt(String(r.period).replace(/\D/g, '')) || 0
      return r.fiscalYear * 10 + q
    }
    return r.fiscalYear
  }

  function cachedEstimates(sym: string): AnalystEstimate[] {
    return estimateCache.value.get(estKey(sym)) ?? []
  }

  /** Find the maximum sort key across all actual data for all symbols */
  function maxActualSortKey(): number {
    let max = -Infinity
    for (const sym of symbols.value) {
      for (const endpoint of groupByEndpoint(metricKeys.value).keys()) {
        for (const r of cachedRows(sym, endpoint)) {
          const sk = toSortKey(r)
          if (sk > max) max = sk
        }
      }
    }
    return max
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

    // Append future estimate periods if estimates are enabled
    if (showEstimates.value && mode.value !== 'indexed' && hasEstimateMetrics.value) {
      const maxSk = maxActualSortKey()
      for (const sym of symbols.value) {
        for (const est of cachedEstimates(sym)) {
          const sk = toSortKey(est)
          if (sk <= maxSk) continue // skip periods that have actuals
          const label = toEstLabel(est)
          if (!entries.has(label)) entries.set(label, sk)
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
        result.push({
          sym, symIdx, mIdx, metric,
          rawValues: alignToXAxis(rows, metric.field),
          yoyValues: alignToXAxis(rows, metric.yoyField),
        })
      }
    }
    return result
  }

  // ── Estimate series helpers ──

  function buildEstimateValues(
    sym: string,
    metric: CompareMetric,
    suffix: 'Avg' | 'High' | 'Low',
    rawValues: (number | null)[],
  ): (number | null)[] {
    if (!metric.estimateField || !showEstimates.value || mode.value === 'indexed') {
      return []
    }

    const estimates = cachedEstimates(sym)
    if (!estimates.length) return []

    const maxSk = maxActualSortKey()
    const futureEst = estimates
      .filter(e => toSortKey(e) > maxSk)
      .sort((a, b) => toSortKey(a) - toSortKey(b))

    if (!futureEst.length) return []

    // Build map: label → estimate value
    const estMap = new Map<string, number | null>()
    for (const e of futureEst) {
      const field = `${metric.estimateField}${suffix}` as keyof AnalystEstimate
      const val = e[field]
      estMap.set(toEstLabel(e), val != null ? Number(val) : null)
    }

    if ([...estMap.values()].every(v => v == null)) return []

    // Find last actual value for this series to connect the line
    let lastActualIdx = -1
    for (let i = rawValues.length - 1; i >= 0; i--) {
      if (rawValues[i] != null) {
        lastActualIdx = i
        break
      }
    }

    return xLabels.value.map((label, i) => {
      if (estMap.has(label)) return estMap.get(label)!
      // Bridge: use the last actual value so the dashed line connects
      if (i === lastActualIdx && lastActualIdx >= 0) return rawValues[lastActualIdx] ?? null
      return null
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
    const currentLabel = labels[idx] ?? ''
    const isEstPeriod = currentLabel.endsWith(' E')
    let html = `<div style="font-size:11px;font-weight:600;margin-bottom:6px">${escapeHtml(currentLabel)}</div>`

    if (isEstPeriod) {
      html += `<div style="font-size:10px;color:#888;margin-bottom:4px">${escapeHtml(t('compare.estimateTooltip'))}</div>`
    }

    const groups = new Map<string, { values: { html: string, raw: number | null }[] }>()

    for (const item of items) {
      const s = allSeries[item.seriesIndex] as Record<string, unknown>
      if (!s) continue

      // Skip estimate high/low series from tooltip — we show them inline
      const estType = s._estimateType as string | undefined
      if (estType === 'high' || estType === 'low') continue

      const unit = s._unit as CompareUnit
      const sym = s._symbol as string
      const mLabel = s._metricLabel as string
      const isEstSeries = estType === 'avg'

      if (!groups.has(mLabel)) groups.set(mLabel, { values: [] })

      if (isEstSeries && isEstPeriod) {
        // For estimate avg series on estimate periods, show avg/high/low
        const avgVal = (s.data as (number | null)[])?.[idx] ?? null
        const highSeries = allSeries.find(
          os => (os as Record<string, unknown>)._symbol === sym
            && (os as Record<string, unknown>)._metricKey === (s._metricKey as string)
            && (os as Record<string, unknown>)._estimateType === 'high',
        )
        const lowSeries = allSeries.find(
          os => (os as Record<string, unknown>)._symbol === sym
            && (os as Record<string, unknown>)._metricKey === (s._metricKey as string)
            && (os as Record<string, unknown>)._estimateType === 'low',
        )
        const highVal = highSeries ? ((highSeries as Record<string, unknown>).data as (number | null)[])?.[idx] ?? null : null
        const lowVal = lowSeries ? ((lowSeries as Record<string, unknown>).data as (number | null)[])?.[idx] ?? null : null

        const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${item.color};margin-right:6px"></span>`
        let line = `${dot}<span style="flex:1">${escapeHtml(sym)}</span>`
        line += `<span style="font-weight:600">${escapeHtml(formatTooltip(avgVal, unit, sym))}</span>`
        if (highVal != null || lowVal != null) {
          line += `<br/><span style="margin-left:14px;font-size:10px;color:#888">${t('compare.estimateHigh')}: ${escapeHtml(formatTooltip(highVal, unit, sym))} · ${t('compare.estimateLow')}: ${escapeHtml(formatTooltip(lowVal, unit, sym))}</span>`
        }
        groups.get(mLabel)!.values.push({ html: line, raw: avgVal })
      } else if (!isEstSeries) {
        // Regular actual series
        const raw = (s._rawValues as (number | null)[])?.[idx] ?? null
        const yoyVal = (s._yoyValues as (number | null)[])?.[idx] ?? null
        const formatted = isIndexed
          ? (yoyVal != null ? `${yoyVal > 0 ? '+' : ''}${yoyVal.toFixed(1)}%` : '--')
          : formatTooltip(raw, unit, sym)

        const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${item.color};margin-right:6px"></span>`
        groups.get(mLabel)!.values.push({
          html: `${dot}<span style="flex:1">${escapeHtml(sym)}</span><span style="font-weight:600">${escapeHtml(formatted)}</span>`,
          raw: isIndexed ? yoyVal : raw,
        })
      }
    }

    for (const [label, group] of groups) {
      html += `<div style="font-size:10px;color:#888;margin:6px 0 2px">${escapeHtml(label)}</div>`
      for (const v of group.values) {
        let bg = ''
        if (isIndexed && v.raw != null) {
          bg = v.raw > 0
            ? 'background:rgba(16,185,129,0.1);'
            : v.raw < 0 ? 'background:rgba(239,68,68,0.1);' : ''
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

    const allSeries: Record<string, unknown>[] = []
    let isFirst = true

    for (const { sym, symIdx, mIdx, metric, rawValues, yoyValues } of prepared) {
      const color = segmentColors[symIdx % segmentColors.length]!
      const plotValues = isIndexed ? yoyValues : rawValues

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
        _rawValues: rawValues,
        _yoyValues: isIndexed ? yoyValues : null,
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

      // Add estimate series (avg, high, low) if applicable
      if (metric.estimateField && showEstimates.value && !isIndexed) {
        const estAvg = buildEstimateValues(sym, metric, 'Avg', rawValues)
        const estHigh = buildEstimateValues(sym, metric, 'High', rawValues)
        const estLow = buildEstimateValues(sym, metric, 'Low', rawValues)

        if (estAvg.some(v => v != null)) {
          // Avg estimate line — dashed, same color
          allSeries.push({
            name: `${sym} · ${metric.label} (E)`,
            type: 'line',
            yAxisIndex: units.indexOf(metric.unit),
            symbol: 'diamond',
            symbolSize: 5,
            smooth: true,
            lineStyle: { width: 1.4, color, type: 'dashed' as const },
            itemStyle: { color, opacity: 0.8 },
            emphasis: { focus: 'series', lineStyle: { width: 2.2 } },
            connectNulls: true,
            data: estAvg,
            _unit: metric.unit,
            _symbol: sym,
            _metricKey: metric.key,
            _metricLabel: metric.label,
            _estimateType: 'avg',
          })

          // High estimate line — dotted, faded
          if (estHigh.some(v => v != null)) {
            allSeries.push({
              name: `${sym} · ${metric.label} (${t('compare.estimateHigh')})`,
              type: 'line',
              yAxisIndex: units.indexOf(metric.unit),
              symbol: 'none',
              smooth: true,
              lineStyle: { width: 1, color, type: 'dotted' as const, opacity: 0.4 },
              itemStyle: { color, opacity: 0.4 },
              connectNulls: true,
              showInLegend: false,
              data: estHigh,
              _unit: metric.unit,
              _symbol: sym,
              _metricKey: metric.key,
              _metricLabel: metric.label,
              _estimateType: 'high',
            })
          }

          // Low estimate line — dotted, faded
          if (estLow.some(v => v != null)) {
            allSeries.push({
              name: `${sym} · ${metric.label} (${t('compare.estimateLow')})`,
              type: 'line',
              yAxisIndex: units.indexOf(metric.unit),
              symbol: 'none',
              smooth: true,
              lineStyle: { width: 1, color, type: 'dotted' as const, opacity: 0.4 },
              itemStyle: { color, opacity: 0.4 },
              connectNulls: true,
              showInLegend: false,
              data: estLow,
              _unit: metric.unit,
              _symbol: sym,
              _metricKey: metric.key,
              _metricLabel: metric.label,
              _estimateType: 'low',
            })
          }
        }
      }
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
          return buildTooltipHtml(items, allSeries, isIndexed, xLabels.value)
        },
      },
      xAxis: {
        type: 'category', data: xLabels.value, boundaryGap: false,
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
    } as ECOption
  })

  const hasData = computed(() => {
    const opt = chartOption.value as Record<string, unknown>
    return opt && 'series' in opt && Array.isArray(opt.series) && opt.series.length > 0
  })

  return { loading, error, chartOption, hasData, fetchAll, isMixedCurrency, uniqueCurrencies, hasEstimateMetrics }
}
