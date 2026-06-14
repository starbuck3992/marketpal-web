import type { TtmMetrics } from '~/types/api-models'

// Shared config for the trailing-twelve-month metrics shown in the watchlist
// table and the stock-detail TTM sidebar. One list drives the table columns,
// the column-group filter, the ?properties= query param and the sidebar rows.

export type TtmMetricGroup = 'valuation' | 'margins' | 'returns'

export interface TtmMetricConfig {
  // Response field name — the BE ?properties= matching is case-insensitive,
  // so the camelCase key doubles as the property name to request.
  key: keyof TtmMetrics
  group: TtmMetricGroup
  // 'multiple' → show as-is via formatRatio (e.g. 29.4);
  // 'percent'  → raw ratio (e.g. 0.253) × 100, then formatPercent (25.3 %).
  kind: 'multiple' | 'percent'
}

export const TTM_METRIC_CONFIGS: TtmMetricConfig[] = [
  // Valuation
  { key: 'priceToEarningsRatio', group: 'valuation', kind: 'multiple' },
  { key: 'priceToEarningsGrowthRatio', group: 'valuation', kind: 'multiple' },
  {
    key: 'forwardPriceToEarningsGrowthRatio',
    group: 'valuation',
    kind: 'multiple',
  },
  { key: 'priceToSalesRatio', group: 'valuation', kind: 'multiple' },
  { key: 'priceToBookRatio', group: 'valuation', kind: 'multiple' },
  { key: 'priceToFreeCashFlowRatio', group: 'valuation', kind: 'multiple' },

  // Margins
  { key: 'grossProfitMargin', group: 'margins', kind: 'percent' },
  { key: 'operatingProfitMargin', group: 'margins', kind: 'percent' },
  { key: 'netProfitMargin', group: 'margins', kind: 'percent' },

  // Returns
  { key: 'returnOnEquity', group: 'returns', kind: 'percent' },
  { key: 'returnOnInvestedCapital', group: 'returns', kind: 'percent' },
]

// The exact field list to request via ?properties= — keep in sync with the
// configs so the BE nulls out everything the UI does not render.
export const TTM_PROPERTIES: string[] = TTM_METRIC_CONFIGS.map(
  metricConfig => metricConfig.key,
)
