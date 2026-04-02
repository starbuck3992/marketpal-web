import type { PriceTargetConsensus } from '~/types/api-models'

export function usePriceTarget(symbol: Ref<string>) {
  const { data, error, status, refresh } = useLazyAPI<PriceTargetConsensus>(
    () => `/stocks/${symbol.value}/analysts/price-target-consensus`,
    { server: false },
  )

  return { data, error, status, refresh }
}
