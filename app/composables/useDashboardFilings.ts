import type { Ref } from 'vue'
import type { InvestorFilingHighlight } from '~/types/api-models'

// Recent 13F filings strip (GET /dashboard/filings/highlights?limit → T[]).
// Unlike useDashboardHighlights this is GLOBAL — it is not scoped to the
// dashboard source, so no watchlistId is ever passed and no source watcher
// is needed. Client-only, like every other dashboard fetch.
export function useDashboardFilings(options: { limit?: number } = {}) {
  const { $api } = useNuxtApp()

  const items = ref<InvestorFilingHighlight[]>([]) as Ref<InvestorFilingHighlight[]>
  const limit = ref(options.limit ?? 5)
  const status = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const error = ref<unknown>(null)

  async function fetchHighlights() {
    if (import.meta.server) return
    status.value = 'pending'
    error.value = null
    try {
      items.value = await $api<InvestorFilingHighlight[]>('/dashboard/filings/highlights', {
        query: { limit: limit.value },
      })
      status.value = 'success'
    } catch (caughtError) {
      error.value = caughtError
      status.value = 'error'
      items.value = []
    }
  }

  onMounted(fetchHighlights)

  return { items, limit, status, error, refresh: fetchHighlights }
}
