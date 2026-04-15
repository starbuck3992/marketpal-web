export type FinancialPeriod = 'FY' | 'quarter' | 'Q1' | 'Q2' | 'Q3' | 'Q4'

export type ChartRange = '3Y' | '5Y'

export interface FinancialTableColumn {
  accessorKey: string
  header: string
}

export interface FinancialTableRow {
  metric: string
  _chartData?: { year: string, value: number }[]
  // Per-year YoY growth as a decimal (0.082 = +8.2%), keyed by year label.
  _growths?: Record<string, number>
  // When true, the cell colours invert (positive growth → red, negative → green).
  _inverted?: boolean
  [key: string]: unknown
}
