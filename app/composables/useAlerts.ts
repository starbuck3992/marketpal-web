import type { AlertDto } from '~/types/api-models'

/**
 * Orchestrates the caller's alert list: load with a state ladder, an optimistic
 * enable/disable toggle (flip → PATCH → revert on failure, mirroring
 * `useDashboardRead.toggleRead`), and delete. Create lives in the modal (raw
 * `useAlertsApi`) — the page reloads via `load()` afterwards.
 */
export function useAlerts() {
  const api = useAlertsApi()

  const alerts = ref<AlertDto[]>([])
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const error = ref<unknown>(null)

  async function load() {
    if (import.meta.server) return
    status.value = 'pending'
    error.value = null
    try {
      alerts.value = await api.listAlerts()
      status.value = 'success'
    } catch (loadError) {
      error.value = loadError
      status.value = 'error'
    }
  }

  // Optimistically flip one alert's enabled state and persist it. Reverts and
  // re-throws on failure so the caller can surface the error.
  async function toggleEnabled(alert: AlertDto) {
    const next = !alert.isEnabled
    alert.isEnabled = next
    try {
      await api.updateAlert(alert.id, { isEnabled: next })
    } catch (toggleError) {
      alert.isEnabled = !next
      throw toggleError
    }
  }

  // Delete an alert, then drop it from the list on success. Re-throws on
  // failure (the caller toasts).
  async function remove(id: string) {
    await api.deleteAlert(id)
    alerts.value = alerts.value.filter(alert => alert.id !== id)
  }

  return { alerts, status, error, load, toggleEnabled, remove }
}
