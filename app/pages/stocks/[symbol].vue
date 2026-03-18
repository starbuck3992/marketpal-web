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

      <div class="flex flex-col lg:flex-row gap-6 mt-6">
        <!-- Main content -->
        <div class="min-w-0 flex-1">
          <UTabs
            v-model="activeTab"
            :items="tabs"
            variant="link"
            class="w-full"
            :ui="{
              trigger: 'cursor-pointer shrink-0',
              list: 'overflow-x-auto scrollbar-hide flex-nowrap',
            }"
          >
            <template #financials>
              <StockFinancialsTab
                :symbol="symbol"
                :period="period"
              />
            </template>

            <template #metrics>
              <StockKeyMetricsTab
                :symbol="symbol"
                :stock-currency="stock.currency"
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

            <template #segmentation>
              <StockSegmentationTab
                :symbol="symbol"
                :stock-currency="stock.currency"
                :period="period"
              />
            </template>

            <template #insiders>
              <StockInsidersTab
                :symbol="symbol"
                :currency="stock.currency"
              />
            </template>
          </UTabs>
        </div>

        <!-- Sidebar: news + press releases -->
        <aside class="lg:w-80 xl:w-88 shrink-0 lg:border-l lg:border-muted lg:pl-6">
          <div class="lg:sticky lg:top-4">
            <StockLatestNews :symbol="symbol" />
            <StockPressReleases :symbol="symbol" />
          </div>
        </aside>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types'
import type { StockDetail } from '~/types/api-models'

const route = useRoute()
const symbol = computed(() => (route.params.symbol as string).toUpperCase())
const {
  public: { apiBase },
} = useRuntimeConfig()
const { finance } = useAppConfig()
const { t } = useI18n()
const { formatPrice, formatCompact } = useFormatters()

const period = ref<FinancialPeriod>(finance.defaultPeriod)
const activeTab = ref('financials')

const {
  data: stock,
  error,
  status,
  refresh,
} = useFetch<StockDetail>(() => `/stocks/${symbol.value}`, {
  baseURL: apiBase,
})

const tabs = [
  {
    label: t('stockDetail.tabs.financials'),
    icon: 'i-lucide-bar-chart-3',
    slot: 'financials',
    value: 'financials',
  },
  {
    label: t('stockDetail.tabs.keyMetrics'),
    icon: 'i-lucide-gauge',
    slot: 'metrics',
    value: 'metrics',
  },
  {
    label: t('stockDetail.tabs.margins'),
    icon: 'i-lucide-percent',
    slot: 'margins',
    value: 'margins',
  },
  {
    label: t('stockDetail.tabs.balanceSheet'),
    icon: 'i-lucide-scale',
    slot: 'balance',
    value: 'balance',
  },
  {
    label: t('stockDetail.tabs.cashFlow'),
    icon: 'i-lucide-banknote',
    slot: 'cashflow',
    value: 'cashflow',
  },
  {
    label: t('stockDetail.tabs.segmentation'),
    icon: 'i-lucide-pie-chart',
    slot: 'segmentation',
    value: 'segmentation',
  },
  {
    label: t('stockDetail.tabs.insiders'),
    icon: 'i-lucide-user-check',
    slot: 'insiders',
    value: 'insiders',
  },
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
          exchange: stock.value.exchange,
        })
      : t('stockDetail.meta.fallbackDescription', { symbol: symbol.value }),
  ogTitle: () =>
    stock.value
      ? `${stock.value.name} (${stock.value.ticker}) — ${formatPrice(stock.value.price, stock.value.currency)}`
      : symbol.value,
  ogDescription: () =>
    stock.value?.description ?? t('stockDetail.meta.fallbackDescription', { symbol: symbol.value }),
  ogImage: () => stock.value?.logoUrl ?? undefined,
})
</script>
