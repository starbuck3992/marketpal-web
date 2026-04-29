import type { InsiderTrade } from '~/types/api-models'
import {
  CATEGORIES,
  CATEGORY_COLORS,
  type InsiderCategory,
} from '~/composables/useInsiderData'

const ANIMATION_DURATION = 600
const DOT_SIZE = 10

interface DayGroup {
  date: string
  trades: InsiderTrade[]
  category: InsiderCategory
}

interface UseInsiderChartOptions {
  filtered: ComputedRef<InsiderTrade[]>
  priceData: ComputedRef<{ date: string, price: number }[]>
  toDateKey: (raw: string) => string
  resolveClose: (dateStr: string) => number | null
  currency: Ref<string>
}

export function useInsiderChart(opts: UseInsiderChartOptions) {
  const { filtered, priceData, toDateKey, resolveClose, currency } = opts

  const { t } = useI18n()
  const {
    formatPrice,
    formatInteger,
    formatPercent,
    formatDate,
    formatCompact,
  } = useFormatters()
  const {
    colors,
    axisLabel: axisColor,
    splitLine: splitColor,
    tooltipMuted,
  } = useChartTheme()
  const colorMode = useColorMode()
  const dotBorder = computed(() =>
    colorMode.value === 'dark' ? '#1e1e1e' : '#fff',
  )

  // Group trades by date + category
  const dotData = computed(() => {
    const result = Object.fromEntries(
      CATEGORIES.map(cat => [cat, [] as DayGroup[]]),
    ) as Record<InsiderCategory, DayGroup[]>

    const grouped = new Map<string, Map<InsiderCategory, InsiderTrade[]>>()
    for (const tr of filtered.value) {
      const date = toDateKey(tr.transactionDate)
      const cat = tr.transactionCategory as InsiderCategory
      let dateMap = grouped.get(date)
      if (!dateMap) {
        dateMap = new Map()
        grouped.set(date, dateMap)
      }
      const arr = dateMap.get(cat)
      if (arr) arr.push(tr)
      else dateMap.set(cat, [tr])
    }

    for (const [date, dateMap] of grouped) {
      for (const [cat, trades] of dateMap) {
        result[cat].push({ date, trades, category: cat })
      }
    }

    return result
  })

  function tooltipFormatter(params: unknown): string {
    const p = (Array.isArray(params) ? params[0] : params) as Record<
      string,
      unknown
    >
    if (!p) return ''

    const pData = p.data as Record<string, unknown> | undefined

    // Trade scatter tooltip
    if (pData?.trades) {
      const trades = pData.trades as InsiderTrade[]
      const rows = trades
        .map(tr => {
          const catColor
            = CATEGORY_COLORS[tr.transactionCategory as InsiderCategory]
              ?? '#6B7280'
          const pctLine
            = tr.percentageOfHoldings != null
              ? `<br/>&nbsp;&nbsp;• ${t('stockDetail.insiders.pctHoldings')}: `
              + `<b>${formatPercent(tr.percentageOfHoldings)}</b>`
              : ''
          return (
            `<div style="margin-top:6px;border-top:1px solid rgba(128,128,128,0.2);padding-top:4px">`
            + `<b>${tr.reportingName}</b> · `
            + `<span style="color:${tooltipMuted.value}">${tr.typeOfOwner}</span>`
            + `<br/>&nbsp;&nbsp;• ${t('stockDetail.insiders.date')}: `
            + `<b>${formatDate(tr.transactionDate)}</b>`
            + `<br/>&nbsp;&nbsp;• Action: `
            + `<b style="color:${catColor}">${t(`stockDetail.insiders.cat.${tr.transactionCategory}`)}</b>`
            + `<br/>&nbsp;&nbsp;• ${t('stockDetail.insiders.shares')}: `
            + `<b>${formatInteger(tr.securitiesTransacted)}</b>`
            + `<br/>&nbsp;&nbsp;• ${t('stockDetail.insiders.price')}: `
            + `<b>${formatPrice(tr.price, currency.value)}</b>`
            + `<br/>&nbsp;&nbsp;• ${t('stockDetail.insiders.value')}: `
            + `<b>${formatCompact(tr.transactionValue, currency.value)}</b>`
            + pctLine
            + `<br/>&nbsp;&nbsp;• Form: <b>${tr.formType}</b>`
            + `<br/>&nbsp;&nbsp;• ${t('stockDetail.insiders.filing')}: `
            + `<a href="${tr.url}" target="_blank" `
            + `style="color:#3B82F6;text-decoration:underline">SEC</a>`
            + `</div>`
          )
        })
        .join('')

      return `<div style="font-size:12px;width:340px;max-height:300px;overflow-y:auto;overflow-x:hidden;word-wrap:break-word">${rows}</div>`
    }

    // Price line tooltip
    const pValue = p.value as [string, number] | undefined
    return (
      `<div style="font-size:12px">`
      + `<b>${formatDate(String(pValue?.[0] ?? ''))}</b><br/>`
      + `${t('stockDetail.insiders.price')}: `
      + `<b>${formatPrice(pValue?.[1] as number, currency.value)}</b>`
      + `</div>`
    )
  }

  const chartOption = computed<ECOption>(() => {
    const activeCats = CATEGORIES.filter(
      cat => dotData.value[cat].length > 0,
    )

    // Scatter series: overlay on price grid, sized by transaction value
    const scatterSeries = activeCats.map(cat => ({
      name: t(`stockDetail.insiders.cat.${cat}`),
      type: 'scatter' as const,
      data: dotData.value[cat].map(d => {
        const closePrice = resolveClose(d.date) ?? d.trades[0]?.price ?? 0
        return {
          value: [d.date, closePrice],
          trades: d.trades,
          category: d.category,
        }
      }),
      symbolSize: DOT_SIZE,
      itemStyle: {
        color: CATEGORY_COLORS[cat],
        borderColor: dotBorder.value,
        borderWidth: 1.5,
        opacity: 0.85,
      },
      emphasis: {
        itemStyle: {
          borderWidth: 2,
          shadowBlur: 6,
          shadowColor: 'rgba(0,0,0,0.3)',
        },
      },
      z: 10,
    }))

    return {
      grid: { left: 60, right: 16, top: 30, bottom: 32 },
      legend: {
        top: 0,
        type: 'scroll',
        textStyle: { fontSize: 11, color: axisColor.value },
        selectedMode: 'multiple',
        data: activeCats.map(cat => ({
          name: t(`stockDetail.insiders.cat.${cat}`),
          itemStyle: { color: CATEGORY_COLORS[cat] },
        })),
      },
      xAxis: {
        type: 'time',
        axisLabel: { fontSize: 11, color: axisColor.value },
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
        confine: true,
        enterable: true,
        hideDelay: 300,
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
          areaStyle: {
            color: {
              type: 'linear',
              x: 0,
              y: 0,
              x2: 0,
              y2: 1,
              colorStops: [
                { offset: 0, color: colors.primary + '33' },
                { offset: 1, color: colors.primary + '05' },
              ],
            },
          },
        },
        ...scatterSeries,
      ],
      animation: true,
      animationDuration: ANIMATION_DURATION,
    }
  })

  return { chartOption }
}
