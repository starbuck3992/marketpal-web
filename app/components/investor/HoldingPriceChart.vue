<template>
  <DeferredChart
    :option="option"
    height="280px"
  />
</template>

<script setup lang="ts">
import type { FilerHoldingTransaction, HistoricalPrice } from '~/types/api-models'

const props = defineProps<{
  prices: HistoricalPrice[]
  transactions: FilerHoldingTransaction[]
  currency?: string
}>()

const { t } = useI18n()
const { formatPrice, formatInteger } = useFormatters()
const { colors, axisLabel, splitLine } = useChartTheme()

// Clear buy/sell semantics regardless of theme.
const BUY = '#10B981'
const SELL = '#EF4444'

// 13F holdings are reported as of quarter-end; place markers there.
function quarterEnd(year: number, quarter: number): number {
  const monthDay = ['03-31', '06-30', '09-30', '12-31'][quarter - 1] ?? '12-31'
  return new Date(`${year}-${monthDay}`).getTime()
}

function classify(tx: FilerHoldingTransaction): 'buy' | 'sell' | null {
  const delta = tx.sharesDelta ?? 0
  const action = tx.action?.toLowerCase() ?? ''
  if (delta > 0 || action === 'buy' || action === 'add') return 'buy'
  if (delta < 0 || action === 'sell' || action === 'reduce') return 'sell'
  return null
}

interface Marker {
  value: [string, number]
  tx: FilerHoldingTransaction
}

const option = computed<ECOption>(() => {
  const prices = props.prices
  if (!prices.length) return {}

  const xData = prices.map(p => p.date)
  const priceData = prices.map(p => p.price)
  const priceTimes = prices.map(p => new Date(p.date).getTime())

  // Snap a transaction's quarter-end to the nearest trading day we have.
  const nearestIndex = (target: number) => {
    let best = 0
    let bestDiff = Infinity
    for (let i = 0; i < priceTimes.length; i++) {
      const diff = Math.abs(priceTimes[i]! - target)
      if (diff < bestDiff) {
        bestDiff = diff
        best = i
      }
    }
    return best
  }

  const buys: Marker[] = []
  const sells: Marker[] = []
  for (const tx of props.transactions) {
    const kind = classify(tx)
    if (!kind) continue
    const idx = nearestIndex(quarterEnd(tx.year, tx.quarter))
    const marker: Marker = { value: [xData[idx]!, priceData[idx]!], tx }
    ;(kind === 'buy' ? buys : sells).push(marker)
  }

  const markerTooltip = (tx: FilerHoldingTransaction) => {
    const delta = tx.sharesDelta
    const deltaStr = delta != null && delta !== 0
      ? ` · ${delta > 0 ? '+' : ''}${formatInteger(delta)}`
      : ''
    return `Q${tx.quarter} ${tx.year}${deltaStr}`
  }

  return {
    grid: { left: 8, right: 8, top: 28, bottom: 8, containLabel: true },
    legend: {
      top: 0,
      right: 0,
      itemWidth: 10,
      itemHeight: 10,
      textStyle: { fontSize: 10, color: axisLabel.value },
      data: [t('investors.holding.buys'), t('investors.holding.sells')],
    },
    tooltip: {
      trigger: 'axis',
      confine: true,
      axisPointer: { type: 'line', lineStyle: { color: splitLine.value } },
      formatter: (params: unknown) => {
        const arr = (Array.isArray(params) ? params : [params]) as Record<string, unknown>[]
        const date = arr[0]?.axisValue as string
        let html = `<div style="font-size:11px;font-weight:600">${date}</div>`
        for (const p of arr) {
          if (p.seriesType === 'line') {
            html += `<div style="font-size:11px">${t('investors.holding.price')}: ${formatPrice(p.data as number, props.currency)}</div>`
          } else {
            const tx = (p.data as { tx?: FilerHoldingTransaction })?.tx
            if (tx) html += `<div style="font-size:11px;color:${p.color}">● ${markerTooltip(tx)}</div>`
          }
        }
        return html
      },
    },
    xAxis: {
      type: 'category',
      data: xData,
      boundaryGap: false,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: {
        fontSize: 10,
        color: axisLabel.value,
        formatter: (v: string) => (v ?? '').slice(0, 7),
      },
    },
    yAxis: {
      type: 'value',
      scale: true,
      axisLabel: { fontSize: 10, color: axisLabel.value },
      splitLine: { lineStyle: { color: splitLine.value } },
    },
    series: [
      {
        name: t('investors.holding.price'),
        type: 'line',
        data: priceData,
        symbol: 'none',
        smooth: true,
        lineStyle: { width: 1.6, color: colors.primary },
        areaStyle: { color: colors.primary, opacity: 0.08 },
        z: 1,
      },
      {
        name: t('investors.holding.buys'),
        type: 'scatter',
        data: buys,
        symbol: 'triangle',
        symbolSize: 11,
        itemStyle: { color: BUY, borderColor: '#fff', borderWidth: 1 },
        z: 3,
      },
      {
        name: t('investors.holding.sells'),
        type: 'scatter',
        data: sells,
        symbol: 'triangle',
        symbolRotate: 180,
        symbolSize: 11,
        itemStyle: { color: SELL, borderColor: '#fff', borderWidth: 1 },
        z: 3,
      },
    ],
    animation: true,
    animationDuration: 400,
  }
})
</script>
