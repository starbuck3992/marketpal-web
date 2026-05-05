import {
  COMPARE_METRICS,
  LINE_STYLES,
  UNIT_LABELS,
  type CompareEndpoint,
  type CompareMetric,
  type CompareUnit,
} from '~/config/compareMetrics'

// Metrics where lower values are better (valuation ratios)
const LOWER_IS_BETTER = new Set(['pe', 'ps', 'pb', 'evEbitda'])

interface FetchedRow {
  period: string
  fiscalYear: number
  reportedCurrency: string
  [field: string]: unknown
}

export function useCompareData(
  symbols: Ref<string[]>,
  metricKeys: Ref<string[]>,
  period: Ref<'FY' | 'quarter'>,
  mode: Ref<'absolute' | 'indexed'>,
) {
  const { $api } = useNuxtApp()
  const {
    segmentColors,
    axisLabel: axisColor,
    splitLine: splitColor,
  } = useChartTheme()
  const { formatCompact } = useFormatters()

  function escapeHtml(str: string): string {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
  }

  const cache = ref<Map<string, FetchedRow[]>>(new Map())
  const loading = ref(false)
  const error = ref<unknown>(null)

  const fetchLimit = computed(() => (period.value === 'quarter' ? 20 : 5))

  function cacheKey(sym: string, endpoint: string) {
    return `${sym}-${endpoint}-${period.value}`
  }

  function groupMetricsByEndpoint(
    keys: string[],
  ): Map<CompareEndpoint, CompareMetric[]> {
    const map = new Map<CompareEndpoint, CompareMetric[]>()
    for (const key of keys) {
      const metric = COMPARE_METRICS.find(m => m.key === key)
      if (!metric) continue
      const arr = map.get(metric.endpoint)
      if (arr) arr.push(metric)
      else map.set(metric.endpoint, [metric])
    }
    return map
  }

  async function fetchAll() {
    if (!symbols.value.length || !metricKeys.value.length) return
    loading.value = true
    error.value = null

    const grouped = groupMetricsByEndpoint(metricKeys.value)
    const fetches: { key: string, promise: Promise<FetchedRow[] | null> }[] = []

    for (const sym of symbols.value) {
      for (const [endpoint, metrics] of grouped) {
        const key = cacheKey(sym, endpoint)
        if (cache.value.has(key)) continue

        const properties = [...new Set(metrics.map(m => m.field))]
        const params: Record<string, unknown> = {
          period: period.value,
          limit: fetchLimit.value,
          properties,
        }

        fetches.push({
          key,
          promise: $api<FetchedRow[]>(`/stocks/${sym}/${endpoint}`, { params })
            .catch(() => null),
        })
      }
    }

    const results = await Promise.all(fetches.map(f => f.promise))

    const updated = new Map(cache.value)
    let failCount = 0
    for (let i = 0; i < fetches.length; i++) {
      const rows = results[i]
      if (rows) updated.set(fetches[i]!.key, rows)
      else failCount++
    }
    cache.value = updated

    if (failCount > 0 && failCount === fetches.length) {
      error.value = new Error('All data fetches failed')
    }

    loading.value = false
  }

  function pruneCache() {
    const grouped = groupMetricsByEndpoint(metricKeys.value)
    const validKeys = new Set<string>()
    for (const sym of symbols.value) {
      for (const endpoint of grouped.keys()) {
        validKeys.add(cacheKey(sym, endpoint))
      }
    }
    const pruned = new Map<string, FetchedRow[]>()
    for (const [k, v] of cache.value) {
      if (validKeys.has(k)) pruned.set(k, v)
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

  const currencyMap = computed<Map<string, string>>(() => {
    const map = new Map<string, string>()
    for (const sym of symbols.value) {
      const grouped = groupMetricsByEndpoint(metricKeys.value)
      for (const endpoint of grouped.keys()) {
        const rows = cache.value.get(cacheKey(sym, endpoint))
        if (rows?.length && rows[0]!.reportedCurrency) {
          map.set(sym, rows[0]!.reportedCurrency)
          break
        }
      }
    }
    return map
  })

  const hasCurrencyMetrics = computed(() =>
    metricKeys.value.some(k => {
      const m = COMPARE_METRICS.find(x => x.key === k)
      return m && (m.unit === 'usd' || m.unit === 'usd_ps')
    }),
  )

  const uniqueCurrencies = computed(() => [...new Set(currencyMap.value.values())])

  const isMixedCurrency = computed(
    () => hasCurrencyMetrics.value && uniqueCurrencies.value.length > 1,
  )

  function rowLabel(r: FetchedRow): string {
    if (period.value === 'quarter')
      return `${r.period} '${String(r.fiscalYear).slice(-2)}`
    return String(r.fiscalYear)
  }

  function rowSortKey(r: FetchedRow): number {
    if (period.value === 'quarter') {
      const q = parseInt(String(r.period).replace(/\D/g, '')) || 0
      return r.fiscalYear * 10 + q
    }
    return r.fiscalYear
  }

  const xLabels = computed(() => {
    const labelMap = new Map<string, number>()
    const grouped = groupMetricsByEndpoint(metricKeys.value)

    for (const sym of symbols.value) {
      for (const endpoint of grouped.keys()) {
        const rows = cache.value.get(cacheKey(sym, endpoint))
        if (!rows?.length) continue
        for (const r of rows) {
          const label = rowLabel(r)
          const key = rowSortKey(r)
          if (!labelMap.has(label)) labelMap.set(label, key)
        }
      }
    }

    return [...labelMap.entries()]
      .sort((a, b) => a[1] - b[1])
      .map(([label]) => label)
  })

  const unitsInUse = computed<(CompareUnit | 'indexed')[]>(() => {
    if (mode.value === 'indexed') return ['indexed']
    const seen = new Set<CompareUnit>()
    for (const key of metricKeys.value) {
      const m = COMPARE_METRICS.find(x => x.key === key)
      if (m) seen.add(m.unit)
    }
    return [...seen]
  })

  function formatAxisLabel(
    value: number,
    unit: CompareUnit | 'indexed',
  ): string {
    switch (unit) {
      case 'usd':
        return formatCompact(value) ?? ''
      case 'usd_ps':
        return `${value.toFixed(1)}`
      case 'percent':
        return `${(value * 100).toFixed(0)}%`
      case 'ratio':
        return value.toFixed(1)
      case 'indexed':
        return value.toFixed(0)
    }
  }

  function formatTooltipValue(
    raw: number | null,
    unit: CompareUnit,
    sym: string,
  ): string {
    if (raw == null) return '--'
    const ccy = currencyMap.value.get(sym) ?? ''
    switch (unit) {
      case 'usd':
        return ccy
          ? `${formatCompact(raw)} ${ccy}`
          : (formatCompact(raw) ?? '--')
      case 'usd_ps':
        return ccy
          ? `${raw.toFixed(2)} ${ccy}`
          : raw.toFixed(2)
      case 'percent':
        return `${(raw * 100).toFixed(1)}%`
      case 'ratio':
        return raw.toFixed(2)
    }
  }

  function axisName(unit: CompareUnit | 'indexed'): string {
    if (unit === 'indexed') return UNIT_LABELS.indexed.name
    if (unit === 'percent' || unit === 'ratio') return UNIT_LABELS[unit].name
    const currencies = uniqueCurrencies.value
    if (currencies.length === 1) {
      const c = currencies[0]!
      return unit === 'usd_ps' ? `${c} / Share` : c
    }
    if (currencies.length > 1) {
      const joined = currencies.join(' / ')
      return unit === 'usd_ps' ? `${joined} / Share` : joined
    }
    return UNIT_LABELS[unit].name
  }

  const chartOption = computed<ECOption>(() => {
    if (!xLabels.value.length) return {}

    const isIndexed = mode.value === 'indexed'
    const units = unitsInUse.value
    const allSeries: Record<string, unknown>[] = []
    let isFirstSeries = true

    const preSeries: {
      sym: string
      symIdx: number
      mIdx: number
      metric: CompareMetric
      rawValues: (number | null)[]
    }[] = []

    for (let symIdx = 0; symIdx < symbols.value.length; symIdx++) {
      const sym = symbols.value[symIdx]!
      for (let mIdx = 0; mIdx < metricKeys.value.length; mIdx++) {
        const mKey = metricKeys.value[mIdx]!
        const metric = COMPARE_METRICS.find(x => x.key === mKey)
        if (!metric) continue
        const rows = cache.value.get(cacheKey(sym, metric.endpoint))
        if (!rows?.length) continue

        const valueMap = new Map<string, number | null>()
        for (const r of rows) {
          const val = r[metric.field]
          valueMap.set(rowLabel(r), val != null ? Number(val) : null)
        }
        const rawValues = xLabels.value.map(label => valueMap.get(label) ?? null)
        preSeries.push({ sym, symIdx, mIdx, metric, rawValues })
      }
    }

    let commonBaseIdx = -1
    if (isIndexed && preSeries.length > 0) {
      for (let i = 0; i < xLabels.value.length; i++) {
        if (preSeries.every(s => s.rawValues[i] != null && s.rawValues[i] !== 0)) {
          commonBaseIdx = i
          break
        }
      }
    }

    for (const { sym, symIdx, mIdx, metric, rawValues } of preSeries) {
      const color = segmentColors[symIdx % segmentColors.length]!

      let plotValues = rawValues
      if (isIndexed) {
        const baseIdx = commonBaseIdx >= 0 ? commonBaseIdx : rawValues.findIndex(v => v != null && v !== 0)
        const base = baseIdx >= 0 ? rawValues[baseIdx] : null
        plotValues
          = base != null
            ? rawValues.map(v =>
              v != null ? +((v / base) * 100).toFixed(2) : null,
            )
            : rawValues
      }

      const yIdx = isIndexed ? 0 : units.indexOf(metric.unit)
      const dashStyle = LINE_STYLES[mIdx % LINE_STYLES.length]!

      const symCurrency = currencyMap.value.get(sym) ?? ''
      const showCurrency
        = !isIndexed
        && (metric.unit === 'usd' || metric.unit === 'usd_ps')
        && symCurrency
      const seriesName = showCurrency
        ? `${sym} · ${metric.label} (${symCurrency})`
        : `${sym} · ${metric.label}`

      const series: Record<string, unknown> = {
        name: seriesName,
        type: 'line',
        yAxisIndex: yIdx,
        symbol: 'circle',
        symbolSize: 4,
        smooth: true,
        lineStyle: { width: 1.8, color, type: dashStyle },
        itemStyle: { color },
        emphasis: { focus: 'series', lineStyle: { width: 2.6 } },
        data: plotValues,
        _rawValues: rawValues,
        _unit: metric.unit,
        _symbol: sym,
        _metricKey: metric.key,
        _metricLabel: metric.label,
      }

      if (isIndexed && isFirstSeries) {
        series.markLine = {
          silent: true,
          symbol: 'none',
          lineStyle: { color: splitColor.value, type: 'solid', width: 1 },
          label: {
            show: true,
            position: 'insideEndTop',
            color: axisColor.value,
            fontSize: 9,
            formatter: 'BASE 100',
          },
          data: [{ yAxis: 100 }],
        }
      }
      isFirstSeries = false

      allSeries.push(series)
    }

    if (!allSeries.length) return {}

    const yAxes = units.map((unit, i) => {
      const isRight = i % 2 === 1
      const offset = Math.floor(i / 2) * 60
      return {
        type: 'value',
        scale: true,
        position: isRight ? 'right' : 'left',
        offset,
        name: axisName(unit),
        nameLocation: 'end',
        nameGap: 14,
        nameTextStyle: { color: axisColor.value, fontSize: 9 },
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: {
          fontSize: 10,
          color: axisColor.value,
          formatter: (v: number) => formatAxisLabel(v, unit),
        },
        splitLine: { show: i === 0, lineStyle: { color: splitColor.value } },
      }
    })

    const leftAxes = units.filter((_, i) => i % 2 === 0).length
    const rightAxes = units.filter((_, i) => i % 2 === 1).length
    const axisWidth = 60
    const leftMargin = 20 + leftAxes * axisWidth
    const rightMargin = 16 + rightAxes * axisWidth

    return {
      grid: { left: leftMargin, right: rightMargin, top: 64, bottom: 70 },
      toolbox: {
        top: 28,
        right: 4,
        feature: {
          saveAsImage: {
            title: 'Save',
            pixelRatio: 2,
            name: `compare-${symbols.value.join('-')}`,
          },
        },
        iconStyle: { borderColor: axisColor.value },
        emphasis: { iconStyle: { borderColor: axisColor.value } },
        itemSize: 13,
        itemGap: 10,
      },
      legend: {
        top: 4,
        left: 'center',
        type: 'scroll',
        textStyle: { fontSize: 10, color: axisColor.value },
        itemWidth: 18,
        itemHeight: 2,
        itemGap: 14,
      },
      tooltip: {
        trigger: 'axis',
        confine: true,
        axisPointer: {
          type: 'cross',
          lineStyle: { color: splitColor.value, type: 'dashed' },
          crossStyle: { color: splitColor.value },
        },
        formatter: (params: unknown) => {
          const items = params as {
            seriesName: string
            data: number | null
            color: string
            seriesIndex: number
          }[]
          if (!Array.isArray(items) || !items.length) return ''

          const idx = (items[0] as { dataIndex: number }).dataIndex
          const header = xLabels.value[idx] ?? ''
          let html = `<div style="font-size:11px;font-weight:600;margin-bottom:6px">${escapeHtml(header)}</div>`

          const byMetric = new Map<string, {
            metricKey: string
            values: { html: string, raw: number | null }[]
          }>()
          for (const item of items) {
            const s = allSeries[item.seriesIndex] as Record<string, unknown>
            if (!s) continue
            const unit = s._unit as CompareUnit
            const sym = s._symbol as string
            const metricKey = s._metricKey as string
            const metricLabel = s._metricLabel as string
            const rawArr = s._rawValues as (number | null)[]
            const raw = rawArr?.[idx] ?? null
            const formatted = isIndexed
              ? (item.data != null ? item.data.toFixed(1) : '--')
              : formatTooltipValue(raw, unit, sym)

            if (!byMetric.has(metricLabel)) {
              byMetric.set(metricLabel, { metricKey, values: [] })
            }
            const dot = `<span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${item.color};margin-right:6px"></span>`
            byMetric.get(metricLabel)!.values.push({
              html: `${dot}<span style="flex:1">${escapeHtml(sym)}</span><span style="font-weight:600">${escapeHtml(formatted)}</span>`,
              raw,
            })
          }

          for (const [label, group] of byMetric) {
            const numericVals = group.values
              .map(v => v.raw)
              .filter((v): v is number => v != null)

            let best: number | null = null
            let worst: number | null = null
            if (numericVals.length > 1) {
              const lowerIsBetter = LOWER_IS_BETTER.has(group.metricKey)
              best = lowerIsBetter ? Math.min(...numericVals) : Math.max(...numericVals)
              worst = lowerIsBetter ? Math.max(...numericVals) : Math.min(...numericVals)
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
        },
      },
      xAxis: {
        type: 'category',
        data: xLabels.value,
        boundaryGap: false,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { fontSize: 10, color: axisColor.value },
      },
      yAxis: yAxes,
      dataZoom: [
        { type: 'inside', start: 0, end: 100 },
        {
          type: 'slider',
          start: 0,
          end: 100,
          height: 24,
          bottom: 12,
          borderColor: splitColor.value,
          textStyle: { fontSize: 9, color: axisColor.value },
        },
      ],
      series: allSeries,
      animation: true,
      animationDuration: 400,
    }
  })

  const hasData = computed(() => {
    const opt = chartOption.value as Record<string, unknown>
    return (
      opt
      && 'series' in opt
      && Array.isArray(opt.series)
      && opt.series.length > 0
    )
  })

  return {
    loading,
    error,
    chartOption,
    hasData,
    fetchAll,
    isMixedCurrency,
    uniqueCurrencies,
  }
}
