export function useSegmentationChart(opts: {
  keys: Ref<string[]>
  allKeys: Ref<string[]>
  stackedData: Ref<Record<string, unknown>[]>
  rawStacked: Ref<Record<string, unknown>[]>
  otherLabel: Ref<string>
  currency: Ref<string>
}) {
  const { formatCompact } = useFormatters()
  const { segmentColors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()

  const otherKeys = computed(() => {
    const topSet = new Set(opts.keys.value)
    return opts.allKeys.value.filter(k => !topSet.has(k))
  })

  const rawByYear = computed(() => {
    const map = new Map<string, Record<string, unknown>>()
    for (const row of opts.rawStacked.value) map.set(String(row.year), row)
    return map
  })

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
        const items = Array.isArray(params)
          ? params as Record<string, unknown>[]
          : [params as Record<string, unknown>]
        const year = (items[0]?.axisValue as string) ?? ''
        const dot = 'display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px'
        const rawRow = rawByYear.value.get(year)

        const rows = [...items].reverse()
          .filter(p => (p.value as number) !== 0 && p.seriesName)
          .flatMap((p) => {
            if (p.seriesName === opts.otherLabel.value && rawRow && otherKeys.value.length > 0) {
              return otherKeys.value
                .map(k => ({ name: k, value: Number(rawRow[k]) || 0 }))
                .filter(s => s.value !== 0)
                .sort((a, b) => b.value - a.value)
                .map(s =>
                  `<span style="${dot};background:${p.color};opacity:0.6"></span>`
                  + `${s.name}: <b>${formatCompact(s.value, opts.currency.value)}</b>`,
                )
            }
            return [
              `<span style="${dot};background:${p.color}"></span>`
              + `${p.seriesName}: <b>${formatCompact(p.value as number, opts.currency.value)}</b>`,
            ]
          })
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
      axisLabel: {
        formatter: (v: number) => formatCompact(v),
        fontSize: 11,
        color: axisColor.value,
      },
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
          formatter: (p: unknown) =>
            formatCompact((p as { value: number }).value, opts.currency.value),
          fontSize: 10,
          color: axisColor.value,
        },
        tooltip: { show: false },
      },
    ],
    animation: true,
    animationDuration: 600,
  }))

  function segmentChartOption(
    years: string[],
    values: number[],
    color: string,
  ): ECOption {
    return {
      grid: { left: 50, right: 8, top: 8, bottom: 24 },
      tooltip: {
        trigger: 'axis',
        formatter: (params: unknown) => {
          const items = Array.isArray(params)
            ? params as Record<string, unknown>[]
            : [params as Record<string, unknown>]
          const p = items[0]
          if (!p) return ''
          const val = formatCompact(p.value as number, opts.currency.value)
          return `<div style="font-size:12px"><b>${p.axisValue}</b><br/>${val}</div>`
        },
      },
      xAxis: {
        type: 'category',
        data: years,
        axisLabel: { fontSize: 10, color: axisColor.value },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      yAxis: {
        type: 'value',
        axisLabel: {
          formatter: (v: number) => formatCompact(v),
          fontSize: 10,
          color: axisColor.value,
        },
        splitLine: { lineStyle: { color: splitColor.value } },
      },
      series: [{
        type: 'bar',
        data: values,
        itemStyle: { color, borderRadius: [4, 4, 0, 0] },
      }],
      animation: true,
      animationDuration: 400,
    }
  }

  function sankeyChartOption(
    rows: { name: string, value: number }[],
    totalLabel: string,
  ): ECOption {
    const filtered = rows.filter(r => r.value > 0)
    const total = filtered.reduce((sum, r) => sum + r.value, 0)

    return {
      tooltip: {
        trigger: 'item',
        formatter: (p: unknown) => {
          const item = p as Record<string, unknown>
          if (item.dataType === 'edge') {
            const d = item.data as { value: number }
            const val = formatCompact(d.value, opts.currency.value)
            return `<div style="font-size:12px">${item.name}<br/><b>${val}</b></div>`
          }
          const d = item.data as { value?: number }
          const val = d.value ?? total
          return `<div style="font-size:12px"><b>${item.name}</b><br/>${formatCompact(val, opts.currency.value)}</div>`
        },
      },
      series: [{
        type: 'sankey',
        layoutIterations: 0,
        draggable: false,
        nodeGap: 12,
        nodeWidth: 20,
        left: '15%',
        right: '15%',
        top: 8,
        bottom: 8,
        data: [
          ...filtered.map((r, i) => ({
            name: r.name,
            itemStyle: {
              color: segmentColors[i % segmentColors.length],
            },
          })),
          {
            name: totalLabel,
            itemStyle: { color: axisColor.value },
          },
        ],
        links: filtered.map((r, i) => ({
          source: r.name,
          target: totalLabel,
          value: r.value,
          lineStyle: {
            color: segmentColors[i % segmentColors.length],
            opacity: 0.3,
          },
        })),
        label: {
          show: true,
          fontSize: 11,
          color: axisColor.value,
        },
        emphasis: { focus: 'adjacency' },
      }],
      animation: true,
      animationDuration: 600,
    }
  }

  return { stackedChartOption, segmentChartOption, sankeyChartOption }
}
