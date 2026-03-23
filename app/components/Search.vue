<template>
  <UDashboardSearch
    v-model:search-term="searchTerm"
    :groups="groups"
    :color-mode="false"
    :placeholder="$t('search.placeholder')"
    :loading="status === 'pending'"
    size="lg"
    :ui="{
      item: 'py-3 px-4 gap-3',
      itemLabelBase: 'text-base',
      itemLabelSuffix: 'text-sm',
    }"
  >
    <template #item-leading="{ item }">
      <StockLogo
        :symbol="item.suffix ?? ''"
        :url="item.logoUrl ?? null"
      />
    </template>
  </UDashboardSearch>
</template>

<script setup lang="ts">
import { refDebounced } from '@vueuse/core'

const { t } = useI18n()
const { $api } = useNuxtApp()

const searchTerm = ref('')
const searchTermDebounced = refDebounced(searchTerm, 300)

const {
  data: stocks,
  status,
  refresh,
} = useLazyFetch('/stocks/search', {
  $fetch: $api as typeof $fetch,
  key: 'command-palette-stocks-search',
  params: { query: searchTermDebounced, limit: 10 },
  immediate: false,
  watch: false,
  transform: (
    data: {
      id: string
      name: string
      ticker: string
      logoUrl: string | null
    }[],
  ) => {
    return (
      data?.map(stock => ({
        id: stock.id,
        label: stock.name,
        suffix: stock.ticker,
        logoUrl: stock.logoUrl,
        to: `/stocks/${stock.ticker}`,
      })) || []
    )
  },
  server: false,
})

watch(searchTermDebounced, q => {
  if (q.length >= 1) refresh()
  else stocks.value = undefined
})

const popularStocks = usePopularStocks()

const groups = computed(() => {
  const result = []
  if (!searchTerm.value) {
    result.push({
      id: 'popular',
      label: t('search.groupPopular'),
      items: popularStocks,
      ignoreFilter: true,
    })
  }
  result.push({
    id: 'stocks',
    label: searchTerm.value
      ? t('search.groupStocksMatching', { query: searchTerm.value })
      : t('search.groupStocks'),
    items: stocks.value || [],
    ignoreFilter: true,
  })
  return result
})
</script>
