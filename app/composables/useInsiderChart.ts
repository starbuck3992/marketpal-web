import type { InsiderTrade } from '~/types/api-models'

const MIN_SYMBOL_SIZE = 10
const SYMBOL_SIZE_STEP = 4
const MAX_SYMBOL_SIZE = 24
const ANIMATION_DURATION = 600

interface ScatterPoint {
  value: [string, number]
  trades: InsiderTrade[]
  symbolSize: number
}

interface UseInsiderChartOptions {
  data: Ref<InsiderTrade[] | null | undefined>
  priceData: ComputedRef<{ date: string; price: number }[]>
  resolveClose: (tradeDate: string) => number | null
  pctOfHoldings: (tr: InsiderTrade) => number | null
  toDateKey: (raw: string) => string
  currency: Ref<string>
}

export function useInsiderChart(opts: UseInsiderChartOptions) {
  const { data, priceData, resolveClose, pctOfHoldings, toDateKey, currency } = opts

  const { t } = useI18n()
  const { formatPrice, formatInteger, formatPercent, formatDate } = useFormatters()
  const { colors, axisLabel: axisColor, splitLine: splitColor, tooltipMuted } = useChartTheme()

  function buildScatter(type: 'A' | 'D') {
    return computed<ScatterPoint[]>(() => {
      if (!data.value?.length || !priceData.value.length) return []

      const grouped = new Map<string, InsiderTrade[]>()
      for (const tr of data.value) {
        if (tr.acquisitionOrDisposition !== type) continue
        const date = toDateKey(tr.transactionDate)
        const arr = grouped.get(date)
        if (arr) arr.push(tr)
        else grouped.set(date, [tr])
      }

      const points: ScatterPoint[] = []
      for (const [date, trades] of grouped) {
        const close = resolveClose(date)
        if (close == null) continue
        points.push({
          value: [date, close],
          trades,
          symbolSize: Math.min(MIN_SYMBOL_SIZE + (trades.length - 1) * SYMBOL_SIZE_STEP, MAX_SYMBOL_SIZE),
        })
      }
      return points
    })
  }

  const buyScatter = buildScatter('A')
  const sellScatter = buildScatter('D')

  function tooltipFormatter(params: unknown): string {
    const p = (Array.isArray(params) ? params[0] : params) as Record<string, unknown>
    if (!p) return ''

    const pData = p.data as Record<string, unknown> | undefined
    if (!pData?.trades) {
      const pValue = p.value as [string, number] | undefined
      return `<div style="font-size:12px"><b>${toDateKey(String(pValue?.[0] ?? ''))}</b><br/>${t('stockDetail.insiders.price')}: <b>${formatPrice(pValue?.[1] as number, currency.value)}</b></div>`
    }

    const trades = pData.trades as InsiderTrade[]
    const isBuyTrade = trades[0]!.acquisitionOrDisposition === 'A'
    const typeColor = isBuyTrade ? colors.secondary : colors.negative
    const typeLabel = isBuyTrade ? t('stockDetail.insiders.buy') : t('stockDetail.insiders.sell')
    const date = formatDate(trades[0]!.transactionDate)

    const rows = trades.map((tr) => {
      const pct = pctOfHoldings(tr)
      const pctStr = pct != null ? ` &middot; ${formatPercent(pct)} ${t('stockDetail.insiders.ofHoldings')}` : ''
      return `<div style="margin-top:4px"><b>${tr.reportingName}</b><br/>${t('stockDetail.insiders.shares')}: <b>${formatInteger(tr.securitiesTransacted)}</b>${pctStr} &middot; ${t('stockDetail.insiders.price')}: <b>${formatPrice(tr.price, currency.value)}</b></div>`
    }).join('')

    return `
      <div style="font-size:12px;max-width:280px">
        <span style="color:${tooltipMuted.value}">${date}</span> &middot; <span style="color:${typeColor};font-weight:600">${typeLabel}</span>${trades.length > 1 ? ` (${trades.length}x)` : ''}
        ${rows}
      </div>
    `
  }

  const scatterSymbolSize = ((
    _value: unknown,
    params: Record<string, unknown>,
  ) => (params.data as { symbolSize: number }).symbolSize) as unknown as number

  const chartOption = computed<ECOption>(() => ({
    grid: { left: 60, right: 16, top: 16, bottom: 32 },
    xAxis: {
      type: 'time',
      axisLabel: {
        fontSize: 11,
        color: axisColor.value,
      },
      axisLine: { show: false },
      axisTick: { show: false },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLabel: {
        formatter: (v: number) => formatPrice(v, currency.value),
        fontSize: 11,
        color: axisColor.value,
      },
      splitLine: { lineStyle: { color: splitColor.value } },
    },
    tooltip: {
      trigger: 'item',
      formatter: tooltipFormatter,
    },
    series: [
      {
        name: t('stockDetail.insiders.price'),
        type: 'line',
        data: priceData.value.map(p => [p.date, p.price]),
        smooth: true,
        symbol: 'none',
        lineStyle: { color: colors.primary, width: 2 },
        itemStyle: { color: colors.primary },
      },
      {
        name: t('stockDetail.insiders.buy'),
        type: 'scatter',
        data: buyScatter.value,
        symbolSize: scatterSymbolSize,
        itemStyle: { color: colors.secondary, borderColor: colors.secondary, borderWidth: 1.5 },
        z: 10,
      },
      {
        name: t('stockDetail.insiders.sell'),
        type: 'scatter',
        data: sellScatter.value,
        symbolSize: scatterSymbolSize,
        itemStyle: { color: colors.negative, borderColor: colors.negative, borderWidth: 1.5 },
        z: 10,
      },
    ],
    animation: true,
    animationDuration: ANIMATION_DURATION,
  }))

  return { chartOption }
}
