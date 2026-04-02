import type { GradesConsensus } from '~/types/api-models'

export function useAnalystRating(symbol: Ref<string>) {
  const { data, error, status, refresh } = useLazyAPI<GradesConsensus>(
    () => `/stocks/${symbol.value}/analysts/grades-consensus`,
    { server: false },
  )

  const totalRatings = computed(() => {
    if (!data.value) return 0
    return data.value.strongBuy + data.value.buy + data.value.hold + data.value.sell + data.value.strongSell
  })

  return { data, error, status, refresh, totalRatings }
}
