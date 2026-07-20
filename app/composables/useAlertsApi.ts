import type {
  AlertDto,
  AlertFiresPage,
  AlertMetricGroup,
  CreateAlertResponse,
  CreateMetricAlertRequest,
  CreateReportAlertRequest,
  UpdateAlertRequest,
} from '~/types/api-models'

/**
 * Thin wrapper around the /alerts endpoints. Holds no state — call sites do
 * the orchestration (see `useAlerts`). Mirrors `useWatchlistReportApi`.
 */
export function useAlertsApi() {
  const { $api } = useNuxtApp()

  function listAlerts(): Promise<AlertDto[]> {
    return $api<AlertDto[]>('/alerts')
  }

  function getAlert(id: string): Promise<AlertDto> {
    return $api<AlertDto>(`/alerts/${id}`)
  }

  function listMetricCatalog(): Promise<AlertMetricGroup[]> {
    return $api<AlertMetricGroup[]>('/alerts/metrics')
  }

  function createMetricAlert(
    body: CreateMetricAlertRequest,
  ): Promise<CreateAlertResponse> {
    return $api<CreateAlertResponse>('/alerts/metric', { method: 'POST', body })
  }

  function createReportAlert(
    body: CreateReportAlertRequest,
  ): Promise<CreateAlertResponse> {
    return $api<CreateAlertResponse>('/alerts/report', { method: 'POST', body })
  }

  function updateAlert(id: string, body: UpdateAlertRequest): Promise<AlertDto> {
    return $api<AlertDto>(`/alerts/${id}`, { method: 'PATCH', body })
  }

  async function deleteAlert(id: string): Promise<void> {
    await $api(`/alerts/${id}`, { method: 'DELETE' })
  }

  // Fired-alert history, newest first. `page` is 1-based (clamped server-side).
  function listFires(page: number, limit: number): Promise<AlertFiresPage> {
    return $api<AlertFiresPage>('/alerts/fires', { query: { page, limit } })
  }

  return {
    listAlerts,
    getAlert,
    listMetricCatalog,
    createMetricAlert,
    createReportAlert,
    updateAlert,
    deleteAlert,
    listFires,
  }
}

/**
 * The 400/409 error bodies from the alerts API are a plain message string (not
 * a `{ code, message }` object). $fetch surfaces the body on `error.data` —
 * return it verbatim so the caller can toast it; fall back to a generic label.
 */
export function extractAlertErrorMessage(error: unknown, fallback: string): string {
  const responseBody = (error as { data?: unknown })?.data
  if (typeof responseBody === 'string' && responseBody.trim().length > 0) {
    return responseBody
  }
  return fallback
}
