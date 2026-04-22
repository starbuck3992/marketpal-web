import type { FavoriteResult } from '~/types/api-models'

export function useFavorite(ticker: MaybeRefOrGetter<string>) {
  const { $api } = useNuxtApp()

  const { data, refresh } = useAPI<FavoriteResult>(
    () => `/watchlist/favorite/${toValue(ticker)}`,
  )

  const isFavorite = computed(() => data.value?.isFavorite ?? false)

  async function toggle() {
    const previous = data.value?.isFavorite ?? false
    data.value = { isFavorite: !previous }
    try {
      const result = await $api<FavoriteResult>(
        `/watchlist/favorite/${toValue(ticker)}`,
        { method: 'POST' },
      )
      data.value = result
    } catch {
      data.value = { isFavorite: previous }
    }
  }

  watch(
    () => toValue(ticker),
    () => refresh(),
  )

  return { isFavorite, toggle }
}
