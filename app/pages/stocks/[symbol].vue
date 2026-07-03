<template>
  <div>
    <div
      v-if="status === 'pending' || status === 'idle'"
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
          <!-- Top-level groups -->
          <UTabs
            v-model="activeGroup"
            :items="groups"
            variant="link"
            class="w-full"
            :ui="{ trigger: 'cursor-pointer shrink-0' }"
          />

          <!-- Sub-views within the active group (chip row, subordinate to tabs) -->
          <div
            v-if="subTabs.length > 1"
            class="flex items-center gap-1.5 mt-3 overflow-x-auto scrollbar-hide"
          >
            <button
              v-for="sub in subTabs"
              :key="sub.value"
              class="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              :class="activeTab === sub.value
                ? 'bg-primary-100 text-primary-700 dark:bg-primary-950 dark:text-primary-300'
                : 'bg-elevated text-muted hover:text-highlighted'"
              @click="activeTab = sub.value"
            >
              <UIcon
                :name="sub.icon"
                class="size-3.5"
              />
              {{ sub.label }}
            </button>
          </div>

          <div class="mt-4">
            <StockFinancialsTab
              v-if="activeTab === 'financials'"
              :symbol="symbol"
            />
            <StockBalanceSheetTab
              v-else-if="activeTab === 'balance' && activatedTabs.has('balance')"
              :symbol="symbol"
            />
            <StockCashFlowTab
              v-else-if="activeTab === 'cashflow' && activatedTabs.has('cashflow')"
              :symbol="symbol"
            />
            <StockKeyMetricsTab
              v-else-if="activeTab === 'metrics' && activatedTabs.has('metrics')"
              :symbol="symbol"
              :stock-currency="stock.currency"
            />
            <StockMarginsTab
              v-else-if="activeTab === 'margins' && activatedTabs.has('margins')"
              :symbol="symbol"
            />
            <StockSegmentationTab
              v-else-if="activeTab === 'segmentation' && activatedTabs.has('segmentation')"
              :symbol="symbol"
              :stock-currency="stock.currency"
            />
            <StockAnalystTab
              v-else-if="activeTab === 'analyst' && activatedTabs.has('analyst')"
              :symbol="symbol"
              :stock-currency="stock.currency"
              :stock-price="stock.price"
            />
            <StockInsidersTab
              v-else-if="activeTab === 'insiders' && activatedTabs.has('insiders')"
              :symbol="symbol"
              :currency="stock.currency"
            />
            <StockInvestorsTab
              v-else-if="activeTab === 'investors' && activatedTabs.has('investors')"
              :symbol="symbol"
            />
            <StockNewsTab
              v-else-if="activeTab === 'news' && activatedTabs.has('news')"
              :symbol="symbol"
            />
          </div>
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

const {
  data: stock,
  error,
  status,
  refresh,
  // JWT-only endpoint — never fetch during SSR (route is ssr:false anyway).
} = useAPI<StockDetail>(() => `/stocks/${symbol.value}`, { server: false })

// Every sub-view, tagged with the top-level group it belongs to. Grouping the
// views under a few top-level tabs keeps the tab bar readable (vs. one long scroll).
const VIEWS = [
  { value: 'financials', group: 'financials', label: () => t('stockDetail.tabs.financials'), icon: 'i-lucide-bar-chart-3' },
  { value: 'balance', group: 'financials', label: () => t('stockDetail.tabs.balanceSheet'), icon: 'i-lucide-scale' },
  { value: 'cashflow', group: 'financials', label: () => t('stockDetail.tabs.cashFlow'), icon: 'i-lucide-banknote' },
  { value: 'metrics', group: 'financials', label: () => t('stockDetail.tabs.keyMetrics'), icon: 'i-lucide-gauge' },
  { value: 'margins', group: 'financials', label: () => t('stockDetail.tabs.margins'), icon: 'i-lucide-percent' },
  { value: 'segmentation', group: 'financials', label: () => t('stockDetail.tabs.segmentation'), icon: 'i-lucide-pie-chart' },
  { value: 'analyst', group: 'analyst', label: () => t('stockDetail.tabs.analyst'), icon: 'i-lucide-trending-up' },
  { value: 'insiders', group: 'ownership', label: () => t('stockDetail.tabs.insiders'), icon: 'i-lucide-user-check' },
  { value: 'investors', group: 'ownership', label: () => t('stockDetail.tabs.investors'), icon: 'i-lucide-building-2' },
  { value: 'news', group: 'news', label: () => t('stockDetail.tabs.news'), icon: 'i-lucide-newspaper' },
] as const

const groups = computed(() => [
  { label: t('stockDetail.groups.financials'), icon: 'i-lucide-bar-chart-3', value: 'financials' },
  { label: t('stockDetail.groups.analyst'), icon: 'i-lucide-trending-up', value: 'analyst' },
  { label: t('stockDetail.groups.ownership'), icon: 'i-lucide-users', value: 'ownership' },
  { label: t('stockDetail.tabs.news'), icon: 'i-lucide-newspaper', value: 'news' },
])

const activeGroup = ref('financials')
const activeTab = ref('financials')

// Sub-views for the selected group (rendered as secondary link-tabs).
const subTabs = computed(() =>
  VIEWS.filter(v => v.group === activeGroup.value).map(v => ({
    label: v.label(),
    icon: v.icon,
    value: v.value,
  })),
)

// Switching group jumps to its first sub-view (unless the current view already
// belongs to the new group, e.g. deep-linked).
watch(activeGroup, group => {
  const views = VIEWS.filter(v => v.group === group)
  if (!views.some(v => v.value === activeTab.value)) activeTab.value = views[0]!.value
})

// Lazy-load: only mount a view's content once it's first activated.
const activatedTabs = ref(new Set(['financials']))
watch(activeTab, tab => activatedTabs.value.add(tab))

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
