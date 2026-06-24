// The 10 default key metrics shown on the earnings detail (and the inline
// expanded card), with YoY. Field names are the exact JSON keys returned by the
// report batch endpoints; each has a `{field}YoyGrowth` sibling.
//
// Format rules (mirror useTtmFormat):
//  - 'compact' → formatCompact (large currency amounts: revenue, FCF, …)
//  - 'ratio'   → formatRatio (multiples / per-share: EPS, P/E, net debt/EBITDA)
//  - 'pct'     → value is a raw ratio (0.44) → formatPercent(value * 100)
// YoY itself is already a relative % from the BE → formatPct(yoy), no ×100.
// P/E YoY is low-signal (moves with daily price) → showYoy:false (value only).

export type ReportMetricFormat = 'compact' | 'ratio' | 'pct'

// The four endpoints that source the default metrics (balance-sheets is only
// used by the full report).
export type ReportMetricType
  = 'income-statements' | 'ratios' | 'cash-flow-statements' | 'key-metrics'

export interface ReportMetricConfig {
  // Unique key — i18n label at dashboard.earnings.metrics.{key}.
  key: string
  type: ReportMetricType
  field: string
  yoyField: string
  format: ReportMetricFormat
  showYoy: boolean
}

export const REPORT_METRICS: ReportMetricConfig[] = [
  { key: 'revenue', type: 'income-statements', field: 'revenue', yoyField: 'revenueYoyGrowth', format: 'compact', showYoy: true },
  { key: 'netIncome', type: 'income-statements', field: 'netIncome', yoyField: 'netIncomeYoyGrowth', format: 'compact', showYoy: true },
  { key: 'epsDiluted', type: 'income-statements', field: 'epsDiluted', yoyField: 'epsDilutedYoyGrowth', format: 'ratio', showYoy: true },
  { key: 'grossProfitMargin', type: 'ratios', field: 'grossProfitMargin', yoyField: 'grossProfitMarginYoyGrowth', format: 'pct', showYoy: true },
  { key: 'operatingProfitMargin', type: 'ratios', field: 'operatingProfitMargin', yoyField: 'operatingProfitMarginYoyGrowth', format: 'pct', showYoy: true },
  { key: 'freeCashFlow', type: 'cash-flow-statements', field: 'freeCashFlow', yoyField: 'freeCashFlowYoyGrowth', format: 'compact', showYoy: true },
  { key: 'operatingCashFlow', type: 'cash-flow-statements', field: 'operatingCashFlow', yoyField: 'operatingCashFlowYoyGrowth', format: 'compact', showYoy: true },
  { key: 'returnOnEquity', type: 'key-metrics', field: 'returnOnEquity', yoyField: 'returnOnEquityYoyGrowth', format: 'pct', showYoy: true },
  { key: 'netDebtToEbitda', type: 'key-metrics', field: 'netDebtToEbitda', yoyField: 'netDebtToEbitdaYoyGrowth', format: 'ratio', showYoy: true },
  { key: 'priceToEarningsRatio', type: 'ratios', field: 'priceToEarningsRatio', yoyField: 'priceToEarningsRatioYoyGrowth', format: 'ratio', showYoy: false },
]

// Base fields to request per endpoint for the default 10 (the batch also fills
// each requested field's YoY sibling). Drives the `?properties=` filter.
export const REPORT_METRIC_PROPERTIES: Record<ReportMetricType, string[]> = {
  'income-statements': ['revenue', 'netIncome', 'epsDiluted'],
  'ratios': ['grossProfitMargin', 'operatingProfitMargin', 'priceToEarningsRatio'],
  'cash-flow-statements': ['freeCashFlow', 'operatingCashFlow'],
  'key-metrics': ['returnOnEquity', 'netDebtToEbitda'],
}
