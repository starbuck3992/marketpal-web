import { useWindowFocus } from '@vueuse/core'
import type { AlertFireDto } from '~/types/api-models'

const FIRES_PAGE_LIMIT = 20

/**
 * Paged history of the caller's fired alerts (GET /alerts/fires, newest
 * first). The delivery status flips Pending → Sent/Failed on a server
 * schedule, so an already-loaded list silently refreshes when the window
 * regains focus (no polling). Call sites key the skeleton off
 * "pending AND nothing to show" so refreshes keep current rows visible.
 */
export function useAlertFires() {
  const api = useAlertsApi()

  const fires = ref<AlertFireDto[]>([])
  const totalCount = ref(0)
  const page = ref(1) // the API is 1-based
  const limit = FIRES_PAGE_LIMIT
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const error = ref<unknown>(null)

  // Drop out-of-order responses when the user pages quickly.
  let requestId = 0

  async function load() {
    if (import.meta.server) return
    const currentRequestId = ++requestId
    status.value = 'pending'
    error.value = null
    try {
      const response = await api.listFires(page.value, limit)
      if (currentRequestId !== requestId) return
      fires.value = response.items
      totalCount.value = response.totalCount
      status.value = 'success'
    } catch (loadError) {
      if (currentRequestId !== requestId) return
      error.value = loadError
      status.value = 'error'
    }
  }

  function setPage(nextPage: number) {
    page.value = nextPage
    load()
  }

  // Pick up Pending → Sent/Failed transitions when the user comes back to the
  // window; only refresh a list that already loaded successfully.
  const windowFocused = useWindowFocus()
  watch(windowFocused, focused => {
    if (focused && status.value === 'success') load()
  })

  return { fires, totalCount, page, limit, status, error, load, setPage }
}
