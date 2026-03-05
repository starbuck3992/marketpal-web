<template>
  <UDashboardSearch
    v-model:search-term="searchTerm"
    :groups="groups"
    :color-mode="false"
    :placeholder="$t('search.placeholder')"
    :loading="status === 'pending' || status === 'idle'"
    size="lg"
    :ui="{ item: 'py-3 px-4 gap-3', itemLabelBase: 'text-base', itemLabelSuffix: 'text-sm' }"
  >
    <template #item-leading="{ item }">
      <StockLogo :symbol="item.suffix" :url="item.logoUrl" />
    </template>
  </UDashboardSearch>
</template>

<script setup lang="ts">
import { refDebounced } from '@vueuse/core'

const { t } = useI18n()
const { apiBase } = useRuntimeConfig().public

const searchTerm = ref('')
const searchTermDebounced = refDebounced(searchTerm, 300)

const { data: stocks, status } = useLazyFetch('/stocks/search', {
  baseURL: apiBase,
  key: 'command-palette-stocks-search',
  params: { query: searchTermDebounced },
  transform: (data: { id: string, name: string, ticker: string, logoUrl: string | null }[]) => {
    return data?.map(stock => ({ id: stock.id, label: stock.name, suffix: stock.ticker, logoUrl: stock.logoUrl, to: `/stocks/${stock.ticker}` })) || []
  },
  server: false
})

const popularStocks = [
  { id: 'AAPL', label: 'Apple Inc.', suffix: 'AAPL', logoUrl: 'https://images.financialmodelingprep.com/symbol/AAPL.png', to: '/stocks/AAPL' },
  { id: 'MSFT', label: 'Microsoft Corporation', suffix: 'MSFT', logoUrl: 'https://images.financialmodelingprep.com/symbol/MSFT.png', to: '/stocks/MSFT' },
  { id: 'GOOGL', label: 'Alphabet Inc.', suffix: 'GOOGL', logoUrl: 'https://images.financialmodelingprep.com/symbol/GOOGL.png', to: '/stocks/GOOGL' },
  { id: 'AMZN', label: 'Amazon.com Inc.', suffix: 'AMZN', logoUrl: 'https://images.financialmodelingprep.com/symbol/AMZN.png', to: '/stocks/AMZN' },
  { id: 'NVDA', label: 'NVIDIA Corporation', suffix: 'NVDA', logoUrl: 'https://images.financialmodelingprep.com/symbol/NVDA.png', to: '/stocks/NVDA' },
  { id: 'TSLA', label: 'Tesla Inc.', suffix: 'TSLA', logoUrl: 'https://images.financialmodelingprep.com/symbol/TSLA.png', to: '/stocks/TSLA' },
  { id: 'META', label: 'Meta Platforms Inc.', suffix: 'META', logoUrl: 'https://images.financialmodelingprep.com/symbol/META.png', to: '/stocks/META' }
]

const groups = computed(() => {
  const result = []
  if (!searchTerm.value) {
    result.push({
      id: 'popular',
      label: t('search.groupPopular'),
      items: popularStocks,
      ignoreFilter: true
    })
  }
  result.push({
    id: 'stocks',
    label: searchTerm.value ? t('search.groupStocksMatching', { query: searchTerm.value }) : t('search.groupStocks'),
    items: stocks.value || [],
    ignoreFilter: true
  })
  return result
})
</script>
