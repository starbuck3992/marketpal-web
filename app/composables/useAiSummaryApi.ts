import type { EarningsSummaryContent, InsiderSummaryContent } from '~/types/api-models'

// First-ever generation calls the AI model and can take seconds to a couple of
// minutes, so the POST gets a generous timeout. Unlock (cache hit) and GET are
// fast and ride the default timeout.
const GENERATE_TIMEOUT_MS = 180_000

// Thin wrapper around the AI summary endpoints. Holds no state — orchestration
// (premium gate, 402 handling, flag flipping) lives in the inline AiAnalysis.vue.
export function useAiSummaryApi() {
  const { $api } = useNuxtApp()

  function getEarnings(earningsId: string) {
    return $api<EarningsSummaryContent>(`/ai/earnings/${earningsId}/summary`)
  }

  function generateEarnings(earningsId: string) {
    return $api<EarningsSummaryContent>(`/ai/earnings/${earningsId}/summary`, {
      method: 'POST',
      timeout: GENERATE_TIMEOUT_MS,
    })
  }

  function getInsider(insiderTradeId: string) {
    return $api<InsiderSummaryContent>(`/ai/insider/${insiderTradeId}/summary`)
  }

  function generateInsider(insiderTradeId: string) {
    return $api<InsiderSummaryContent>(`/ai/insider/${insiderTradeId}/summary`, {
      method: 'POST',
      timeout: GENERATE_TIMEOUT_MS,
    })
  }

  return { getEarnings, generateEarnings, getInsider, generateInsider }
}
