import type { AnalystEstimate, GradesConsensus, PriceTargetConsensus } from '~/types/api-models'
import { estimateKey } from '~/composables/useAnalystEstimates'

const GAUGE_PADDING_RATIO = 0.1
const GAUGE_PADDING_FALLBACK = 1
const PERIOD_ORDER: Record<string, number> = { Q1: 1, Q2: 2, Q3: 3, Q4: 4, FY: 5 }

interface PriceTargetGauge {
  currentPricePosition: number
  consensusPosition: number
  lowPosition: number
  highPosition: number
  low: number
  high: number
  consensus: number
  upside: number | null
}

interface RatingBar {
  key: string
  label: string
  count: number
  pct: number
  barColor: string
}

type MetricKey = 'revenue' | 'ebitda' | 'netIncome' | 'epsDiluted'

interface EstimateMetricConfig {
  key: MetricKey
  label: string
  color: string
  field: string
  format?: (v: number) => string
}

interface ChartDataRow {
  year: string
  fiscalYear: number
  period: string
  revenue: number
  ebitda: number
  netIncome: number
  epsDiluted: number
  [k: string]: unknown
}

function estimateLabel(e: { fiscalYear: number, period: string }): string {
  if (e.period === 'FY') return String(e.fiscalYear)
  return `${e.period} '${String(e.fiscalYear).slice(-2)}`
}

export function useAnalystView(opts: {
  stockPrice: () => number | null
  stockCurrency: () => string
  priceTargetData: () => PriceTargetConsensus | null | undefined
  ratingData: () => GradesConsensus | null | undefined
  totalRatings: () => number
  chartData: Ref<ChartDataRow[]>
  sortedEstimates: Ref<AnalystEstimate[]>
}) {
  const { colors, axisLabel: axisColor, splitLine: splitColor, tooltipMuted } = useChartTheme()
  const { formatCompact, formatRatio } = useFormatters()
  const { t } = useI18n()

  const BEAT_COLOR = colors.secondary
  const MISS_COLOR = colors.negative

  const priceTargetGauge = computed<PriceTargetGauge | null>(() => {
    const target = opts.priceTargetData()
    const currentPrice = opts.stockPrice()
    if (!target || currentPrice == null) return null

    const low = target.targetLow ?? currentPrice
    const high = target.targetHigh ?? currentPrice
    const consensus = target.targetConsensus ?? currentPrice

    const padding = (high - low) * GAUGE_PADDING_RATIO || GAUGE_PADDING_FALLBACK
    const rangeMin = Math.min(low, currentPrice) - padding
    const rangeMax = Math.max(high, currentPrice) + padding
    const rangeSpan = rangeMax - rangeMin || 1
    const toPercent = (value: number) => ((value - rangeMin) / rangeSpan) * 100
    const upside = consensus ? ((consensus - currentPrice) / currentPrice) * 100 : null

    return {
      currentPricePosition: toPercent(currentPrice),
      consensusPosition: toPercent(consensus),
      lowPosition: toPercent(low),
      highPosition: toPercent(high),
      low,
      high,
      consensus,
      upside,
    }
  })

  const ratingBars = computed<RatingBar[]>(() => {
    const d = opts.ratingData()
    if (!d) return []
    const total = opts.totalRatings() || 1
    return [
      { key: 'strongBuy', label: t('stockDetail.analyst.strongBuy'), count: d.strongBuy, pct: (d.strongBuy / total) * 100, barColor: 'bg-success-500' },
      { key: 'buy', label: t('stockDetail.analyst.buy'), count: d.buy, pct: (d.buy / total) * 100, barColor: 'bg-success-400' },
      { key: 'hold', label: t('stockDetail.analyst.hold'), count: d.hold, pct: (d.hold / total) * 100, barColor: 'bg-warning-400' },
      { key: 'sell', label: t('stockDetail.analyst.sell'), count: d.sell, pct: (d.sell / total) * 100, barColor: 'bg-error-400' },
      { key: 'strongSell', label: t('stockDetail.analyst.strongSell'), count: d.strongSell, pct: (d.strongSell / total) * 100, barColor: 'bg-error-500' },
    ]
  })

  const consensusBadgeClass = computed(() => {
    const c = opts.ratingData()?.consensus?.toLowerCase()
    if (!c) return 'bg-muted text-toned'
    if (c.includes('buy')) return 'bg-success-100 text-success-700 dark:bg-success-900/30 dark:text-success-400'
    if (c.includes('sell')) return 'bg-error-100 text-error-700 dark:bg-error-900/30 dark:text-error-400'
    return 'bg-warning-100 text-warning-700 dark:bg-warning-900/30 dark:text-warning-400'
  })

  const estimateMetrics: EstimateMetricConfig[] = [
    { key: 'revenue', label: 'Revenue', color: colors.primary, field: 'revenue' },
    { key: 'ebitda', label: 'EBITDA', color: colors.secondary, field: 'ebitda' },
    { key: 'netIncome', label: 'Net Income', color: colors.neutral, field: 'netIncome' },
    { key: 'epsDiluted', label: 'EPS (Diluted)', color: colors.primary, field: 'eps', format: (v: number) => formatRatio(v) },
  ]

  function prepareEstimateData(m: EstimateMetricConfig) {
    const rows = opts.chartData.value
    const isQuarterly = rows.length > 0 && rows[0]!.period !== 'FY'
    const numActuals = isQuarterly ? 12 : 5

    const actuals = rows.slice(-numActuals)
    const actualKeys = new Set(actuals.map(r => estimateKey(r)))
    const lastActual = actuals[actuals.length - 1]

    const estimates = opts.sortedEstimates.value
    const histByKey = new Map(
      estimates.filter(e => actualKeys.has(estimateKey(e))).map(e => [estimateKey(e), e]),
    )
    const future = lastActual
      ? estimates.filter((e) => {
          if (e.fiscalYear > lastActual.fiscalYear) return true
          if (e.fiscalYear < lastActual.fiscalYear) return false
          return (PERIOD_ORDER[e.period] ?? 0) > (PERIOD_ORDER[lastActual.period] ?? 0)
        })
      : estimates

    const xLabels = [
      ...actuals.map(d => d.year),
      ...future.map(e => `${estimateLabel(e)} E`),
    ]

    const barData: (number | null)[] = [
      ...actuals.map(d => d[m.key] as number),
      ...future.map(() => null),
    ]

    const lastActualVal = actuals.length ? actuals[actuals.length - 1]![m.key] as number : null

    // label → estimate lookup (used by tooltip)
    const estByLabel = new Map<string, AnalystEstimate>()
    for (const e of estimates) estByLabel.set(estimateLabel(e), e)

    return { actuals, future, histByKey, estByLabel, xLabels, barData, lastActualVal }
  }

  function buildEstLine(
    m: EstimateMetricConfig,
    suffix: string,
    actuals: ChartDataRow[],
    future: AnalystEstimate[],
    histByKey: Map<string, AnalystEstimate>,
    lastActualVal: number | null,
  ): (number | null)[] {
    const line: (number | null)[] = [
      ...actuals.map((d) => {
        const est = histByKey.get(estimateKey(d))
        return est ? (est as unknown as Record<string, number>)[`${m.field}${suffix}`] ?? null : null
      }),
      ...future.map(e => (e as unknown as Record<string, number>)[`${m.field}${suffix}`] ?? null),
    ]
    if (future.length > 0 && actuals.length && line[actuals.length - 1] == null) {
      line[actuals.length - 1] = lastActualVal
    }
    return line
  }

  function buildTooltipFormatter(
    m: EstimateMetricConfig,
    estByLabel: Map<string, AnalystEstimate>,
    formatValue: (v: number) => string,
  ) {
    return (params: unknown) => {
      const list = Array.isArray(params) ? params as Record<string, unknown>[] : [params as Record<string, unknown>]
      const first = list[0]
      if (!first) return ''
      const label = (first.axisValue as string) ?? ''

      if (String(label).endsWith(' E')) {
        return formatFutureTooltip(m, label, estByLabel, formatValue)
      }

      return formatActualTooltip(m, label, list, estByLabel, formatValue)
    }
  }

  function formatFutureTooltip(
    m: EstimateMetricConfig,
    label: string,
    estByLabel: Map<string, AnalystEstimate>,
    formatValue: (v: number) => string,
  ): string {
    const key = label.replace(/ E$/, '')
    const est = estByLabel.get(key)
    if (!est) return ''

    const rec = est as unknown as Record<string, number>
    const avg = formatValue(rec[`${m.field}Avg`]!)
    const high = formatValue(rec[`${m.field}High`]!)
    const low = formatValue(rec[`${m.field}Low`]!)

    return `<div style="font-size:12px"><b>${label}</b> <span style="color:${tooltipMuted.value}">(${t('stockDetail.analyst.estimate')})</span><br/>${t('stockDetail.analyst.avg')}: <b>${avg}</b><br/>${t('stockDetail.analyst.high')}: ${high}<br/>${t('stockDetail.analyst.low')}: ${low}</div>`
  }

  function formatActualTooltip(
    m: EstimateMetricConfig,
    label: string,
    list: Record<string, unknown>[],
    estByLabel: Map<string, AnalystEstimate>,
    formatValue: (v: number) => string,
  ): string {
    const barItem = list.find(p => (p as Record<string, unknown>).seriesType === 'bar')
    const actualVal = (barItem?.value ?? null) as number | null
    const histEst = estByLabel.get(label)

    let html = `<div style="font-size:12px"><b>${label}</b>`
    if (actualVal != null) html += `<br/>${t('stockDetail.analyst.actual')}: <b>${formatValue(actualVal)}</b>`

    if (histEst && actualVal != null) {
      const estAvg = (histEst as unknown as Record<string, number>)[`${m.field}Avg`]!
      html += `<br/>${t('stockDetail.analyst.avg')}: ${formatValue(estAvg)}`
      if (estAvg) {
        const surprise = ((actualVal - estAvg) / Math.abs(estAvg)) * 100
        const isBeat = actualVal >= estAvg
        const badgeColor = isBeat ? BEAT_COLOR : MISS_COLOR
        const badgeLabel = isBeat ? t('stockDetail.analyst.beat') : t('stockDetail.analyst.miss')
        html += `<br/>${t('stockDetail.analyst.surprise')}: <b style="color:${badgeColor}">${surprise >= 0 ? '+' : ''}${surprise.toFixed(1)}% ${badgeLabel}</b>`
      }
    }

    html += '</div>'
    return html
  }

  function buildEstimateSeries(
    m: EstimateMetricConfig,
    barData: (number | null)[],
    estAvgLine: (number | null)[],
    estHighLine: (number | null)[],
    estLowLine: (number | null)[],
  ) {
    const hasEstLine = estAvgLine.some(v => v != null)

    const barSeries = {
      type: 'bar' as const,
      name: m.label,
      data: barData,
      itemStyle: { color: m.color, borderRadius: [3, 3, 0, 0] },
      barWidth: '60%',
      z: 1,
    }

    if (!hasEstLine) return [barSeries]

    return [
      barSeries,
      {
        type: 'line' as const,
        name: t('stockDetail.analyst.avg'),
        data: estAvgLine,
        lineStyle: { color: colors.tertiary, width: 2.5, type: 'dashed' as const },
        itemStyle: { color: colors.tertiary },
        symbol: 'diamond' as const,
        symbolSize: 7,
        connectNulls: true,
        z: 5,
      },
      {
        type: 'line' as const,
        name: t('stockDetail.analyst.high'),
        data: estHighLine,
        lineStyle: { color: colors.secondary, width: 1.5, type: 'dotted' as const },
        itemStyle: { color: colors.secondary },
        symbol: 'triangle' as const,
        symbolSize: 5,
        connectNulls: true,
        z: 3,
      },
      {
        type: 'line' as const,
        name: t('stockDetail.analyst.low'),
        data: estLowLine,
        lineStyle: { color: colors.negative, width: 1.5, type: 'dotted' as const },
        itemStyle: { color: colors.negative },
        symbol: 'triangle' as const,
        symbolSize: 5,
        symbolRotate: 180,
        connectNulls: true,
        z: 3,
      },
    ]
  }

  function buildEstimateOption(m: EstimateMetricConfig): ECOption {
    const { actuals, future, histByKey, estByLabel, xLabels, barData, lastActualVal } = prepareEstimateData(m)
    const isSmallNumber = m.key === 'epsDiluted'
    const formatValue = (v: number) => m.format ? m.format(v) : formatCompact(v)

    const estAvgLine = buildEstLine(m, 'Avg', actuals, future, histByKey, lastActualVal)
    const estHighLine = buildEstLine(m, 'High', actuals, future, histByKey, lastActualVal)
    const estLowLine = buildEstLine(m, 'Low', actuals, future, histByKey, lastActualVal)

    return {
      grid: { left: isSmallNumber ? 45 : 60, right: 16, top: 28, bottom: 24 },
      legend: {
        show: true, top: 0, right: 0, itemWidth: 14, itemHeight: 8,
        textStyle: { fontSize: 10, color: axisColor.value },
      },
      tooltip: {
        trigger: 'axis',
        formatter: buildTooltipFormatter(m, estByLabel, formatValue),
      },
      xAxis: {
        type: 'category',
        data: xLabels,
        axisLabel: { fontSize: 11, color: axisColor.value },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        scale: true,
        axisLabel: {
          formatter: (v: number) => isSmallNumber ? formatRatio(v, 1) : formatCompact(v),
          fontSize: 11,
          color: axisColor.value,
        },
        splitLine: { lineStyle: { color: splitColor.value } },
      },
      series: buildEstimateSeries(m, barData, estAvgLine, estHighLine, estLowLine),
      animation: true,
      animationDuration: 400,
    }
  }

  const estimateOptionsMap = computed(() => {
    const map = new Map<string, ECOption>()
    for (const m of estimateMetrics) {
      map.set(m.key, buildEstimateOption(m))
    }
    return map
  })

  return {
    priceTargetGauge,
    ratingBars,
    consensusBadgeClass,
    estimateMetrics,
    estimateOptionsMap,
  }
}
