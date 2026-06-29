import type { NotableInvestorListItem } from '~/types/api-models'

// List of curated 13F filers for the /notable-investors page.
// GET /notable-investors returns the full ~64-entry universe (no pagination);
// sorting and search are handled client-side by the page/table. State is shared
// via useState so a revisit reuses the already-loaded list.
export function useNotableInvestors() {
  const { $api } = useNuxtApp()
  const auth = useAuthStore()

  const list = useState<NotableInvestorListItem[]>(
    'notable-investors-list',
    () => [],
  )
  const status = useState<'idle' | 'pending' | 'success' | 'error'>(
    'notable-investors-status',
    () => 'idle',
  )
  const error = ref<unknown>(null)

  async function fetchAll() {
    if (!auth.isAuthenticated) {
      list.value = []
      status.value = 'idle'
      return
    }
    status.value = 'pending'
    error.value = null
    try {
      list.value = await $api<NotableInvestorListItem[]>('/notable-investors')
      status.value = 'success'
    } catch (caughtError) {
      error.value = caughtError
      status.value = 'error'
    }
  }

  return { list, status, error, fetchAll }
}
