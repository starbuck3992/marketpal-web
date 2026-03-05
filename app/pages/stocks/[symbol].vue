<template>
  <div>
    <div v-if="status === 'pending'" class="flex items-center justify-center py-20">
      <UIcon name="i-lucide-loader-2" class="size-6 animate-spin text-dimmed" />
    </div>

    <ErrorState v-else-if="error" :retry="refresh" />

    <template v-else-if="stock">
      <StockHeading :stock="stock" />
    </template>
  </div>
</template>

<script setup lang="ts">
import type { StockDetail } from '~/types/api-models'

const route = useRoute()
const symbol = computed(() => (route.params.symbol as string).toUpperCase())
const config = useRuntimeConfig()
const { t } = useI18n()
const { formatPrice, formatCompact } = useFormatters()

const { data: stock, error, status, refresh } = useFetch<StockDetail>(() => `/stocks/${symbol.value}`, {
  baseURL: config.public.apiBase
})

useSeoMeta({
  title: () => stock.value ? `${stock.value.name} (${stock.value.ticker})` : symbol.value,
  description: () => stock.value
    ? t('stockDetail.meta.description', {
        name: stock.value.name,
        ticker: stock.value.ticker,
        price: formatPrice(stock.value.price, stock.value.currency),
        marketCap: formatCompact(stock.value.marketCap, stock.value.currency),
        sector: stock.value.sector ?? '',
        exchange: stock.value.exchange
      })
    : t('stockDetail.meta.fallbackDescription', { symbol: symbol.value }),
  ogTitle: () => stock.value ? `${stock.value.name} (${stock.value.ticker}) — ${formatPrice(stock.value.price, stock.value.currency)}` : symbol.value,
  ogDescription: () => stock.value?.description ?? t('stockDetail.meta.fallbackDescription', { symbol: symbol.value }),
  ogImage: () => stock.value?.logoUrl ?? undefined
})
</script>
