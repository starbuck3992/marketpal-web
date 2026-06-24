import type { ReportItem, ReportPeriodRequest, ReportStatementType } from '~/types/api-models'

// Thin wrapper around the five per-type report batch endpoints. Holds no state.
// `?properties=` (CSV) is optional — omit for the full statement. A one-item
// batch (the earnings detail) reads `result[0].data` (null when no report).
export function useReportApi() {
  const { $api } = useNuxtApp()

  function fetchReport<T>(
    type: ReportStatementType,
    items: ReportPeriodRequest[],
    properties?: string[],
  ) {
    return $api<ReportItem<T>[]>(`/financials/${type}`, {
      method: 'POST',
      body: items,
      query: properties && properties.length > 0
        ? { properties: properties.join(',') }
        : undefined,
    })
  }

  return { fetchReport }
}
