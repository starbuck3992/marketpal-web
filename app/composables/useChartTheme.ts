/**
 * Global chart color palette for all visualizations.
 * Change colors here to update every chart across the app.
 */
export function useChartTheme() {
  const colors = {
    primary: '#93B5E1',
    secondary: '#7ECBA1',
    tertiary: '#C4A8E0',
    negative: '#F2A8A8',
    neutral: '#F2CB7F',
    primaryLight: '#B4CDEA',
  } as const

  const areaGradient = [
    { offset: '0%', stopOpacity: 0.4 },
    { offset: '100%', stopOpacity: 0.05 }
  ]

  const barDefaults = {
    radius: 4,
    barPadding: 0.15,
  } as const

  const revenueCategories = {
    revenue: { name: 'Revenue', color: colors.primary },
    netIncome: { name: 'Net Income', color: colors.secondary }
  }

  const epsCategories = {
    epsDiluted: { name: 'EPS (Diluted)', color: colors.primary }
  }

  const marginCategories = {
    gross: { name: 'Gross Margin', color: colors.secondary },
    operating: { name: 'Operating Margin', color: colors.primary },
    net: { name: 'Net Margin', color: colors.tertiary }
  }

  const balanceCategories = {
    totalAssets: { name: 'Total Assets', color: colors.primary },
    totalLiabilities: { name: 'Total Liabilities', color: colors.negative }
  }

  const debtEquityCategories = {
    debtToEquity: { name: 'Debt/Equity', color: colors.neutral }
  }

  const cashFlowCategories = {
    operating: { name: 'Operating', color: colors.secondary },
    investing: { name: 'Investing', color: colors.neutral },
    financing: { name: 'Financing', color: colors.negative }
  }

  const inlineCategories = (name: string) => ({
    value: { name, color: colors.primary }
  })

  const chartRanges: string[] = ['3Y', '5Y', '10Y', 'All']
  const rangeMap: Record<string, number> = { '3Y': 3, '5Y': 5, '10Y': 10 }

  function sliceByRange<T>(data: T[], range: string): T[] {
    if (range === 'All') return data
    return data.slice(-(rangeMap[range] ?? data.length))
  }

  function makeXFormatter(slicedData: { year: string }[]) {
    return (i: number) => slicedData[i]?.year ?? ''
  }

  const compactFormatter = (v: number) => {
    if (Math.abs(v) >= 1e12) return (v / 1e12).toFixed(1) + 'T'
    if (Math.abs(v) >= 1e9) return (v / 1e9).toFixed(0) + 'B'
    if (Math.abs(v) >= 1e6) return (v / 1e6).toFixed(0) + 'M'
    if (Math.abs(v) >= 1e3) return (v / 1e3).toFixed(0) + 'K'
    return v.toFixed(1)
  }

  const pctFormatter = (v: number) => v.toFixed(1) + '%'

  return {
    colors,
    areaGradient,
    barDefaults,
    revenueCategories,
    epsCategories,
    marginCategories,
    balanceCategories,
    debtEquityCategories,
    cashFlowCategories,
    inlineCategories,
    chartRanges,
    sliceByRange,
    makeXFormatter,
    compactFormatter,
    pctFormatter,
  }
}
