import type { InvestorHoldingDetail } from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

/**
 * Single-holding detail + per-quarter transaction history for the activity
 * drawer, backed by GET /investors/{slug}/holdings/{ticker}. Loaded on demand
 * when a holding row is opened (slug+ticker provided), not eagerly.
 */
export function useInvestorHolding(
  slug: Ref<string>,
  ticker: Ref<string | null>,
) {
  const { $api } = useNuxtApp()

  const detail = ref<InvestorHoldingDetail | null>(null)
  const status = ref<FetchStatus>('idle')

  // Drop out-of-order responses when the user flips between holdings quickly.
  let requestId = 0

  async function fetchDetail() {
    // JWT-only endpoint; skip the wasted server-render request.
    if (import.meta.server) return
    if (!slug.value || !ticker.value) {
      detail.value = null
      status.value = 'idle'
      return
    }
    const id = ++requestId
    status.value = 'pending'
    try {
      const res = await $api<InvestorHoldingDetail>(
        `/investors/${slug.value}/holdings/${ticker.value}`,
      )
      if (id !== requestId) return
      detail.value = res
      status.value = 'success'
    } catch {
      if (id !== requestId) return
      detail.value = null
      status.value = 'error'
    }
  }

  watch([slug, ticker], fetchDetail, { immediate: true })

  return { detail, status, refresh: fetchDetail }
}
