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

      <div class="flex flex-col lg:flex-row gap-6 mt-6">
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
              <StockFinancialsTab
                :symbol="symbol"
                :period="period"
              />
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
                :period="period"
              />
            </template>

            <template #balance>
              <StockBalanceSheetTab
                v-if="activatedTabs.has('balance')"
                :symbol="symbol"
                :period="period"
              />
            </template>

            <template #cashflow>
              <StockCashFlowTab
                v-if="activatedTabs.has('cashflow')"
                :symbol="symbol"
                :period="period"
              />
            </template>

            <template #segmentation>
              <StockSegmentationTab
                v-if="activatedTabs.has('segmentation')"
                :symbol="symbol"
                :stock-currency="stock.currency"
                :period="period"
              />
            </template>

            <template #estimates>
              <StockEstimatesTab
                v-if="activatedTabs.has('estimates')"
                :symbol="symbol"
                :period="period"
              />
            </template>

            <template #insiders>
              <StockInsidersTab
                v-if="activatedTabs.has('insiders')"
                :symbol="symbol"
                :currency="stock.currency"
              />
            </template>
          </UTabs>
        </div>

        <aside
          class="lg:w-80 xl:w-88 shrink-0 lg:border-l lg:border-muted lg:pl-6"
        >
          <div class="lg:sticky lg:top-4">
            <div
              class="hidden lg:flex items-center h-9 border-b border-muted mb-3"
            >
              <h3
                class="text-sm font-medium text-muted flex items-center gap-2"
              >
                <UIcon
                  name="i-lucide-newspaper"
                  class="size-4"
                />
                {{ $t("stockDetail.sidebar.latestNews") }}
              </h3>
            </div>
            <StockLatestNews
              :symbol="symbol"
              :hide-title-on-lg="true"
            />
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
const { finance } = useAppConfig()
const { t } = useI18n()
const { formatPrice, formatCompact } = useFormatters()

const period = ref<FinancialPeriod>(finance.defaultPeriod)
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
    label: t('stockDetail.tabs.estimates'),
    icon: 'i-lucide-trending-up',
    slot: 'estimates',
    value: 'estimates',
  },
  {
    label: t('stockDetail.tabs.insiders'),
    icon: 'i-lucide-user-check',
    slot: 'insiders',
    value: 'insiders',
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
