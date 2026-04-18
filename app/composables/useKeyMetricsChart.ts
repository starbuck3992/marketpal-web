import type { ECOption } from 'echarts'
import type { MetricConfig, FormatType } from '~/config/keyMetricsConfig'
import type { KeyMetrics, Ratios } from '~/types/api-models'

interface UseKeyMetricsChartParams {
  metricConfigs: Ref<MetricConfig[]>
  sortedMetrics: Ref<KeyMetrics[]>
  sortedRatios: Ref<Ratios[]>
  xLabel: (item: { period: string, fiscalYear: number }) => string
  sliceCount: Ref<number>
  colors: Record<string, string>
  axisColor: Ref<string>
  splitColor: Ref<string>
  currency: Ref<string>
}

export function useKeyMetricsChart(params: UseKeyMetricsChartParams) {
  const {
    metricConfigs,
    sortedMetrics,
    sortedRatios,
    xLabel,
    sliceCount,
    colors,
    axisColor,
    splitColor,
    currency,
  } = params

  const { formatRatio, formatPercent, formatCompact, formatDays, formatPrice } = useFormatters()

  function formatValue(value: number, format: FormatType): string {
    switch (format) {
      case 'ratio': return formatRatio(value)
      case 'pct': return formatPercent(Number(value) * 100, 2)
      case 'compact': return formatCompact(value, currency.value)
      case 'days': return formatDays(value)
      case 'price': return formatPrice(value, currency.value)
      default: return String(value)
    }
  }

  function formatAxisValue(value: number, format: FormatType): string {
    switch (format) {
      case 'ratio': return formatRatio(value, 1)
      case 'pct': return formatPercent(Number(value) * 100, 0)
      case 'compact': return formatCompact(value)
      case 'days': return formatDays(value)
      case 'price': return formatCompact(value)
      default: return String(value)
    }
  }

  const chartOptionsMap = computed(() => {
    const slicedMetrics = sortedMetrics.value.slice(-sliceCount.value)
    const slicedRatios = sortedRatios.value.slice(-sliceCount.value)
    const map = new Map<string, ECOption>()

    for (const m of metricConfigs.value) {
      const source = m.source === 'metrics' ? slicedMetrics : slicedRatios
      const labels = source.map(d => xLabel(d))
      const values = source.map(d => (d as unknown as Record<string, unknown>)[m.key] as number | null)

      const growthKey = `${String(m.key)}YoyGrowth`
      const growthValues = source.map(d => {
        const v = (d as unknown as Record<string, unknown>)[growthKey] as number | null
        return v != null ? Number((v * 100).toFixed(1)) : null
      })
      const hasGrowthData = growthValues.some(v => v != null)

      const series: ECOption['series'] = hasGrowthData
        ? [
            {
              type: 'bar',
              data: values,
              itemStyle: { color: m.color, borderRadius: [3, 3, 0, 0] },
              barWidth: '60%',
              yAxisIndex: 0,
            },
            {
              type: 'line',
              data: growthValues,
              yAxisIndex: 1,
              symbol: 'circle',
              symbolSize: 4,
              lineStyle: { color: colors.growth, width: 2 },
              itemStyle: { color: colors.growth },
              z: 10,
            },
          ]
        : [
            {
              type: 'bar',
              data: values,
              itemStyle: { color: m.color, borderRadius: [3, 3, 0, 0] },
              barWidth: '60%',
            },
          ]

      const yAxis: ECOption['yAxis'] = hasGrowthData
        ? [
            {
              type: 'value',
              axisLabel: {
                formatter: (v: number) => formatAxisValue(v, m.format),
                fontSize: 10,
                color: axisColor.value,
              },
              splitLine: { lineStyle: { color: splitColor.value } },
            },
            {
              type: 'value',
              position: 'right',
              axisLabel: {
                formatter: (v: number) => `${v > 0 ? '+' : ''}${formatPercent(v, 0)}`,
                fontSize: 10,
                color: colors.growth,
              },
              splitLine: { show: false },
              axisLine: { show: true, lineStyle: { color: colors.growth } },
            },
          ]
        : {
            type: 'value',
            axisLabel: {
              formatter: (v: number) => formatAxisValue(v, m.format),
              fontSize: 10,
              color: axisColor.value,
            },
            splitLine: { lineStyle: { color: splitColor.value } },
          }

      map.set(String(m.key), {
        grid: { left: 50, right: hasGrowthData ? 55 : 8, top: 8, bottom: 24 },
        tooltip: {
          trigger: 'axis',
          formatter: (params: unknown) => {
            const items = Array.isArray(params) ? params : [params]
            const p0 = items[0] as Record<string, unknown>
            const val = p0.value != null ? formatValue(p0.value as number, m.format) : '--'
            let html = `<div style="font-size:12px"><b>${p0.axisValue}</b><br/>${m.label}: <b>${val}</b>`
            if (items.length > 1) {
              const p1 = items[1] as Record<string, unknown>
              if (p1.value != null) {
                const g = p1.value as number
                html += `<br/><span style="color:${colors.growth}">YoY: <b>${g > 0 ? '+' : ''}${formatPercent(g, 1)}</b></span>`
              }
            }
            html += '</div>'
            return html
          },
        },
        xAxis: {
          type: 'category',
          data: labels,
          axisLabel: { fontSize: 10, color: axisColor.value },
          axisLine: { show: false },
          axisTick: { show: false },
        },
        yAxis,
        series,
        animation: true,
        animationDuration: 400,
      })
    }
    return map
  })

  return {
    chartOptionsMap,
    formatValue,
    formatAxisValue,
  }
}
