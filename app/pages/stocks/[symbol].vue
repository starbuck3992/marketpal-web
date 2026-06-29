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

      <hr class="border-muted mt-6">

      <div class="flex flex-col xl:flex-row gap-6 mt-6">
        <div class="min-w-0 flex-1">
          <UTabs
            v-model="activeTab"
            :items="tabs"
            :unmount-on-hide="false"
            variant="link"
            class="w-full"
            :ui="{
              trigger: 'cursor-pointer shrink-0',
              list: 'overflow-x-auto scrollbar-hide flex-nowrap tab-list-fade',
            }"
          >
            <template #financials>
              <StockFinancialsTab :symbol="symbol" />
            </template>

            <template #metrics>
              <StockKeyMetricsTab
                v-if="activatedTabs.has('metrics')"
                :symbol="symbol"
                :stock-currency="stock.currency"
              />
            </template>

            <template #margins>
              <StockMarginsTab
                v-if="activatedTabs.has('margins')"
                :symbol="symbol"
              />
            </template>

            <template #balance>
              <StockBalanceSheetTab
                v-if="activatedTabs.has('balance')"
                :symbol="symbol"
              />
            </template>

            <template #cashflow>
              <StockCashFlowTab
                v-if="activatedTabs.has('cashflow')"
                :symbol="symbol"
              />
            </template>

            <template #segmentation>
              <StockSegmentationTab
                v-if="activatedTabs.has('segmentation')"
                :symbol="symbol"
                :stock-currency="stock.currency"
              />
            </template>

            <template #analyst>
              <StockAnalystTab
                v-if="activatedTabs.has('analyst')"
                :symbol="symbol"
                :stock-currency="stock.currency"
                :stock-price="stock.price"
              />
            </template>

            <template #insiders>
              <StockInsidersTab
                v-if="activatedTabs.has('insiders')"
                :symbol="symbol"
                :currency="stock.currency"
              />
            </template>

            <template #investors>
              <StockNotableInvestorsTab
                v-if="activatedTabs.has('investors')"
                :symbol="symbol"
              />
            </template>

            <template #news>
              <StockNewsTab
                v-if="activatedTabs.has('news')"
                :symbol="symbol"
              />
            </template>
          </UTabs>
        </div>

        <aside class="xl:w-80 2xl:w-88 shrink-0 xl:border-l xl:border-muted xl:pl-6">
          <div class="xl:sticky xl:top-4">
            <div class="hidden xl:flex items-center h-9 border-b border-muted mb-3">
              <h3 class="text-sm font-medium text-muted flex items-center gap-2">
                <UIcon
                  name="i-lucide-gauge"
                  class="size-4"
                />
                {{ $t("stockDetail.ttm.title") }}
              </h3>
            </div>
            <StockTtmSidebar :symbol="symbol" />
          </div>
        </aside>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { StockDetail } from '~/types/api-models'

const route = useRoute()
const symbol = computed(() => (route.params.symbol as string).toUpperCase())
const { t } = useI18n()
const { formatPrice, formatCompact } = useFormatters()

const activeTab = ref('financials')
const activatedTabs = ref(new Set(['financials']))
watch(activeTab, tab => activatedTabs.value.add(tab))

const {
  data: stock,
  error,
  status,
  refresh,
} = useAPI<StockDetail>(() => `/stocks/${symbol.value}`)

const tabs = [
  {
    label: t('stockDetail.tabs.financials'),
    icon: 'i-lucide-bar-chart-3',
    slot: 'financials',
    value: 'financials',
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
    label: t('stockDetail.tabs.segmentation'),
    icon: 'i-lucide-pie-chart',
    slot: 'segmentation',
    value: 'segmentation',
  },
  {
    label: t('stockDetail.tabs.analyst'),
    icon: 'i-lucide-trending-up',
    slot: 'analyst',
    value: 'analyst',
  },
  {
    label: t('stockDetail.tabs.insiders'),
    icon: 'i-lucide-user-check',
    slot: 'insiders',
    value: 'insiders',
  },
  {
    label: t('stockDetail.tabs.notableInvestors'),
    icon: 'i-lucide-landmark',
    slot: 'investors',
    value: 'investors',
  },
  {
    label: t('stockDetail.tabs.news'),
    icon: 'i-lucide-newspaper',
    slot: 'news',
    value: 'news',
  },
]

useSeoMeta({
  title: () =>
    stock.value ? `${stock.value.name} (${stock.value.ticker})` : symbol.value,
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
    stock.value?.description
    ?? t('stockDetail.meta.fallbackDescription', { symbol: symbol.value }),
  ogImage: () => stock.value?.logoUrl ?? undefined,
})
</script>
