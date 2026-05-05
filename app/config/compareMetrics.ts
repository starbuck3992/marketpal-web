export type CompareEndpoint
  = | 'income-statements'
    | 'balance-sheets'
    | 'cash-flow-statements'
    | 'key-metrics'
    | 'ratios'

export type CompareUnit = 'usd' | 'usd_ps' | 'percent' | 'ratio'
export type CompareGroup = 'income' | 'perShare' | 'margins' | 'valuation'

export interface CompareMetric {
  key: string
  label: string
  endpoint: CompareEndpoint
  field: string
  unit: CompareUnit
  group: CompareGroup
}

export const MAX_METRICS = 6
export const MAX_STOCKS = 5

export const COMPARE_METRICS: CompareMetric[] = [
  // Income Statement
  {
    key: 'revenue',
    label: 'Revenue',
    endpoint: 'income-statements',
    field: 'revenue',
    unit: 'usd',
    group: 'income',
  },
  {
    key: 'netIncome',
    label: 'Net Income',
    endpoint: 'income-statements',
    field: 'netIncome',
    unit: 'usd',
    group: 'income',
  },
  {
    key: 'ebitda',
    label: 'EBITDA',
    endpoint: 'income-statements',
    field: 'ebitda',
    unit: 'usd',
    group: 'income',
  },
  {
    key: 'operatingIncome',
    label: 'Operating Income',
    endpoint: 'income-statements',
    field: 'operatingIncome',
    unit: 'usd',
    group: 'income',
  },

  // Cash Flow
  {
    key: 'freeCashFlow',
    label: 'Free Cash Flow',
    endpoint: 'cash-flow-statements',
    field: 'freeCashFlow',
    unit: 'usd',
    group: 'income',
  },

  // Per Share
  {
    key: 'eps',
    label: 'EPS',
    endpoint: 'income-statements',
    field: 'epsDiluted',
    unit: 'usd_ps',
    group: 'perShare',
  },
  {
    key: 'revenuePerShare',
    label: 'Revenue / Share',
    endpoint: 'ratios',
    field: 'revenuePerShare',
    unit: 'usd_ps',
    group: 'perShare',
  },
  {
    key: 'fcfPerShare',
    label: 'FCF / Share',
    endpoint: 'ratios',
    field: 'freeCashFlowPerShare',
    unit: 'usd_ps',
    group: 'perShare',
  },

  // Margins
  {
    key: 'grossMargin',
    label: 'Gross Margin',
    endpoint: 'ratios',
    field: 'grossProfitMargin',
    unit: 'percent',
    group: 'margins',
  },
  {
    key: 'opMargin',
    label: 'Operating Margin',
    endpoint: 'ratios',
    field: 'operatingProfitMargin',
    unit: 'percent',
    group: 'margins',
  },
  {
    key: 'netMargin',
    label: 'Net Margin',
    endpoint: 'ratios',
    field: 'netProfitMargin',
    unit: 'percent',
    group: 'margins',
  },
  {
    key: 'ebitdaMargin',
    label: 'EBITDA Margin',
    endpoint: 'ratios',
    field: 'ebitdaMargin',
    unit: 'percent',
    group: 'margins',
  },

  // Valuation
  {
    key: 'pe',
    label: 'P/E',
    endpoint: 'ratios',
    field: 'priceToEarningsRatio',
    unit: 'ratio',
    group: 'valuation',
  },
  {
    key: 'ps',
    label: 'P/S',
    endpoint: 'ratios',
    field: 'priceToSalesRatio',
    unit: 'ratio',
    group: 'valuation',
  },
  {
    key: 'pb',
    label: 'P/B',
    endpoint: 'ratios',
    field: 'priceToBookRatio',
    unit: 'ratio',
    group: 'valuation',
  },
  {
    key: 'evEbitda',
    label: 'EV/EBITDA',
    endpoint: 'key-metrics',
    field: 'evToEbitda',
    unit: 'ratio',
    group: 'valuation',
  },
]

export const COMPARE_GROUPS: { key: CompareGroup, label: string }[] = [
  { key: 'income', label: 'compare.groups.income' },
  { key: 'perShare', label: 'compare.groups.perShare' },
  { key: 'margins', label: 'compare.groups.margins' },
  { key: 'valuation', label: 'compare.groups.valuation' },
]

export const LINE_STYLES: (string | number[])[] = [
  'solid',
  'dashed',
  'dotted',
  [6, 3, 2, 3],
]

export const UNIT_LABELS: Record<CompareUnit | 'indexed', { name: string }> = {
  usd: { name: '' },
  usd_ps: { name: '/ Share' },
  percent: { name: '%' },
  ratio: { name: 'Ratio' },
  indexed: { name: 'Indexed (Base = 100)' },
}
