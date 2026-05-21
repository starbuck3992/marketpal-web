import type { TokenBalance } from '~/types/api-models'

/**
 * Fetches and caches the authenticated user's token balance. Backed by Nuxt
 * `useState` so the value is shared across pages (e.g. the settings page and
 * any future inline displays in the topbar).
 */
export function useTokenBalance() {
  const { $api } = useNuxtApp()

  const balance = useState<TokenBalance | null>('token-balance', () => null)
  const status = useState<'idle' | 'pending' | 'success' | 'error'>(
    'token-balance-status',
    () => 'idle',
  )
  const error = useState<unknown>('token-balance-error', () => null)

  async function refresh() {
    status.value = 'pending'
    error.value = null
    try {
      balance.value = await $api<TokenBalance>('/tokens/balance')
      status.value = 'success'
    } catch (caughtError) {
      error.value = caughtError
      status.value = 'error'
    }
  }

  return {
    balance,
    status,
    error,
    refresh,
  }
}
