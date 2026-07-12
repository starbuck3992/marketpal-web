import type { StockNotableInvestors } from '~/types/api-models'

// Notable investors holding a given stock, for the panel on the stock detail
// page. Always returns 200 (empty `investors` array = nobody holds it).
// Client-only; `enabled` gates the request so a logged-out visitor never
// triggers the 401 interceptor (stock pages themselves are public).
export function useStockNotableInvestors(
  symbol: Ref<string>,
  enabled: MaybeRefOrGetter<boolean> = true,
) {
  return useLazyAPI<StockNotableInvestors>(
    () => `/stocks/${symbol.value}/notable-investors`,
    { server: false, immediate: toValue(enabled) },
  )
}
