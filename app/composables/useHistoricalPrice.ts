import type { HistoricalPrice } from '~/types/api-models'

export function useHistoricalPrice(
  symbol: Ref<string>,
  from: Ref<string>,
  to: Ref<string>,
) {
  const shouldFetch = computed(() => !!(from.value && to.value))

  const { data, error, status, refresh } = useLazyAPI<HistoricalPrice[]>(
    () => `/stocks/${symbol.value}/historical-price?from=${from.value}&to=${to.value}`,
    {
      server: false,
      immediate: false,
      watch: false,
    },
  )

  watch([symbol, from, to], () => {
    if (shouldFetch.value) refresh()
  }, { immediate: true })

  const sorted = computed(() =>
    [...(data.value ?? [])].sort((a, b) => a.date.localeCompare(b.date)),
  )

  return { data, sorted, error, status, refresh }
}
