<template>
  <div>
    <div
      v-if="status === 'pending'"
      class="flex items-center justify-center py-20"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="size-6 animate-spin text-dimmed"
      />
    </div>

    <ErrorState
      v-else-if="error"
      :retry="refresh"
    />

    <template v-else-if="stock">
      <StockHeading :stock="stock" />

      <UTabs
        v-model="activeTab"
        :items="tabs"
        variant="link"
        class="w-full mt-6"
        :ui="{
          trigger: 'cursor-pointer shrink-0',
          list: 'overflow-x-auto scrollbar-hide flex-nowrap'
        }"
      >
        <template #financials>
          <StockFinancialsTab
            :symbol="symbol"
            :period="period"
          />
        </template>

        <template #margins>
          <StockMarginsTab
            :symbol="symbol"
            :period="period"
          />
        </template>

        <template #balance>
          <StockBalanceSheetTab
            :symbol="symbol"
            :period="period"
          />
        </template>

        <template #cashflow>
          <StockCashFlowTab
            :symbol="symbol"
            :period="period"
          />
        </template>
      </UTabs>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { StockDetail, FinancialPeriod } from '~/types/api-models'
import { DEFAULT_PERIOD } from '~/types/api-models'

const route = useRoute()
const symbol = computed(() => (route.params.symbol as string).toUpperCase())
const config = useRuntimeConfig()
const { t } = useI18n()
const { formatPrice, formatCompact } = useFormatters()

const period = ref<FinancialPeriod>(DEFAULT_PERIOD)
const activeTab = ref('financials')

const {
  data: stock,
  error,
  status,
  refresh
} = useFetch<StockDetail>(() => `/stocks/${symbol.value}`, {
  baseURL: config.public.apiBase
})

const tabs = [
  {
    label: t('stockDetail.tabs.financials'),
    icon: 'i-lucide-bar-chart-3',
    slot: 'financials',
    value: 'financials'
  },
  {
    label: t('stockDetail.tabs.margins'),
    icon: 'i-lucide-percent',
    slot: 'margins',
    value: 'margins'
  },
  {
    label: t('stockDetail.tabs.balanceSheet'),
    icon: 'i-lucide-scale',
    slot: 'balance',
    value: 'balance'
  },
  {
    label: t('stockDetail.tabs.cashFlow'),
    icon: 'i-lucide-banknote',
    slot: 'cashflow',
    value: 'cashflow'
  }
]

useSeoMeta({
  title: () => (stock.value ? `${stock.value.name} (${stock.value.ticker})` : symbol.value),
  description: () =>
    stock.value
      ? t('stockDetail.meta.description', {
          name: stock.value.name,
          ticker: stock.value.ticker,
          price: formatPrice(stock.value.price, stock.value.currency),
          marketCap: formatCompact(stock.value.marketCap, stock.value.currency),
          sector: stock.value.sector ?? '',
          exchange: stock.value.exchange
        })
      : t('stockDetail.meta.fallbackDescription', { symbol: symbol.value }),
  ogTitle: () =>
    stock.value
      ? `${stock.value.name} (${stock.value.ticker}) — ${formatPrice(stock.value.price, stock.value.currency)}`
      : symbol.value,
  ogDescription: () =>
    stock.value?.description ?? t('stockDetail.meta.fallbackDescription', { symbol: symbol.value }),
  ogImage: () => stock.value?.logoUrl ?? undefined
})
</script>
