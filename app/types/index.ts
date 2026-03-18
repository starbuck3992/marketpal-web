export type FinancialPeriod = 'FY' | 'quarter' | 'Q1' | 'Q2' | 'Q3' | 'Q4'

export type ChartRange = '3Y' | '5Y' | '10Y'

export interface FinancialTableColumn {
  accessorKey: string
  header: string
}

export interface FinancialTableRow {
  metric: string
  _chartData?: { year: string, value: number }[]
  [key: string]: unknown
}
