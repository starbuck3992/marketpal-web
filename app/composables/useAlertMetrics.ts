import type { AlertMetricGroup } from '~/types/api-models'

/**
 * The alertable-metric catalog (`GET /alerts/metrics`) is static per deploy, so
 * fetch it once and share it across every create-modal instance via `useState`.
 */
export function useAlertMetrics() {
  const { $api } = useNuxtApp()
  const groups = useState<AlertMetricGroup[]>('alert-metric-catalog', () => [])
  const status = useState<'idle' | 'pending' | 'success' | 'error'>(
    'alert-metric-catalog-status',
    () => 'idle',
  )

  async function ensureLoaded() {
    if (import.meta.server) return
    if (status.value === 'success' || status.value === 'pending') return
    status.value = 'pending'
    try {
      groups.value = await $api<AlertMetricGroup[]>('/alerts/metrics')
      status.value = 'success'
    } catch {
      status.value = 'error'
    }
  }

  return { groups, status, ensureLoaded }
}

/**
 * Turn a catalog token into a readable English label for the picker
 * ("ReturnOnEquity" → "Return On Equity"). Labels stay English to match the
 * metric-naming convention (the stock-detail tabs are the source of truth);
 * the exact token — not this label — is what gets sent back to the API.
 */
export function humanizeMetricName(token: string): string {
  return token
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .trim()
}
