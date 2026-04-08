export function useSegmentationChart(opts: {
  keys: Ref<string[]>
  stackedData: Ref<Record<string, unknown>[]>
  growthData: Ref<Record<string, unknown>[]>
  currency: Ref<string>
}) {
  const { formatCompact, formatPercent } = useFormatters()
  const { segmentColors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()

  const stackedChartOption = computed<ECOption>(() => ({
    grid: { left: 60, right: 16, top: 48, bottom: 32 },
    legend: {
      top: 0,
      textStyle: { fontSize: 11, color: axisColor.value },
      type: 'scroll',
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: unknown) => {
        const items = Array.isArray(params) ? params as Record<string, unknown>[] : [params as Record<string, unknown>]
        const year = (items[0]?.axisValue as string) ?? ''
        const rows = [...items].reverse()
          .filter(p => (p.value as number) !== 0 && p.seriesName)
          .map(p => `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${p.color};margin-right:6px"></span>${p.seriesName}: <b>${formatCompact(p.value as number, opts.currency.value)}</b>`)
          .join('<br/>')
        return `<div style="font-size:12px"><b>${year}</b><br/>${rows}</div>`
      },
    },
    xAxis: {
      type: 'category',
      data: opts.stackedData.value.map(d => String(d.year ?? '')),
      axisLabel: { fontSize: 11, color: axisColor.value },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: (v: number) => formatCompact(v), fontSize: 11, color: axisColor.value },
      splitLine: { lineStyle: { color: splitColor.value } },
    },
    series: [
      ...opts.keys.value.map((key, i) => ({
        name: key,
        type: 'bar' as const,
        stack: 'total',
        data: opts.stackedData.value.map(d => Number(d[key]) || 0),
        itemStyle: {
          color: segmentColors[i % segmentColors.length],
          borderRadius: i === opts.keys.value.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0],
        },
        label: {
          show: true,
          position: 'inside' as const,
          formatter: (p: unknown) => {
            const val = (p as { value: number }).value
            return val ? formatCompact(val, opts.currency.value) : ''
          },
          fontSize: 10,
          color: '#fff',
        },
      })),
      {
        type: 'bar' as const,
        data: opts.stackedData.value.map(d =>
          opts.keys.value.reduce((sum, key) => sum + (Number(d[key]) || 0), 0),
        ),
        itemStyle: { color: 'transparent' },
        barGap: '-100%',
        label: {
          show: true,
          position: 'top' as const,
          formatter: (p: unknown) => formatCompact((p as { value: number }).value, opts.currency.value),
          fontSize: 10,
          color: axisColor.value,
        },
        tooltip: { show: false },
      },
    ],
    animation: true,
    animationDuration: 600,
  }))

  const growthChartOption = computed<ECOption>(() => ({
    grid: { left: 60, right: 16, top: 32, bottom: 32 },
    legend: {
      top: 0,
      textStyle: { fontSize: 11, color: axisColor.value },
      type: 'scroll',
    },
    tooltip: {
      trigger: 'axis',
      formatter: (params: unknown) => {
        const items = Array.isArray(params) ? params as Record<string, unknown>[] : [params as Record<string, unknown>]
        const year = (items[0]?.axisValue as string) ?? ''
        const rows = items
          .filter(p => p.value != null)
          .map(p => `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${p.color};margin-right:6px"></span>${p.seriesName}: <b>${formatPercent(p.value as number)}</b>`)
          .join('<br/>')
        return `<div style="font-size:12px"><b>${year}</b><br/>${rows}</div>`
      },
    },
    xAxis: {
      type: 'category',
      data: opts.growthData.value.map(d => String(d.year ?? '')),
      axisLabel: { fontSize: 11, color: axisColor.value },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: (v: number) => `${v.toFixed(0)} %`, fontSize: 11, color: axisColor.value },
      splitLine: { lineStyle: { color: splitColor.value } },
    },
    series: opts.keys.value.map((key, i) => ({
      name: key,
      type: 'bar' as const,
      data: opts.growthData.value.map(d => d[key] as number | null),
      itemStyle: {
        color: segmentColors[i % segmentColors.length],
        borderRadius: [4, 4, 0, 0],
      },
      barGap: '10%',
      label: {
        show: true,
        position: 'inside' as const,
        formatter: (p: unknown) => {
          const v = (p as { value: number | null }).value
          return v != null ? `${v.toFixed(0)}%` : ''
        },
        fontSize: 10,
        color: '#fff',
      },
    })),
    animation: true,
    animationDuration: 600,
  }))

  return { stackedChartOption, growthChartOption }
}
