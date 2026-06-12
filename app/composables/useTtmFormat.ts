import type { TtmMetrics } from '~/types/api-models'
import type { TtmMetricConfig } from '~/config/ttmMetrics'

// Formats a single TTM metric value according to its config kind. Shared by
// the watchlist table cells and the stock-detail TTM sidebar so the ×100
// scaling rule for ratio-based percentages lives in one place.
export function useTtmFormat() {
  const { formatRatio, formatPercent } = useFormatters()

  function formatTtmValue(metricConfig: TtmMetricConfig, ttm: TtmMetrics | null): string {
    const rawValue = ttm?.[metricConfig.key] ?? null
    if (rawValue === null) return '--'
    // Margins/returns come from the BE as raw ratios (0.253 = 25.3 %) while
    // formatPercent expects an already-scaled value.
    return metricConfig.kind === 'percent'
      ? formatPercent(rawValue * 100)
      : formatRatio(rawValue)
  }

  return { formatTtmValue }
}
