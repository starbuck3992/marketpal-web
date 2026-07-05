<template>
  <div class="p-4 sm:p-6">
    <!-- Profile state ladder -->
    <InvestorDetailSkeleton v-if="profileStatus === 'pending' || profileStatus === 'idle'" />
    <ErrorState
      v-else-if="profileStatus === 'error' || !detail"
      :retry="refreshProfile"
    />

    <div
      v-else
      class="space-y-6"
    >
      <div class="space-y-3">
        <UBreadcrumb :items="breadcrumbItems" />
        <InvestorHeading
          :detail="detail"
          :performance="performance"
        />
      </div>

      <!-- Portfolio overview: allocation | performance vs S&P 500 -->
      <InvestorOverview
        :sectors="sectors"
        :sectors-pending="sectorsPending"
        :quarterly-points="quarterlyPoints"
        :quarterly-pending="quarterlyPending"
        :quarterly-demo="quarterlyDemo"
        :series-label="detail.displayName"
      />

      <!-- Holdings / Activity (full width; holding detail expands inline) -->
      <div>
        <UTabs
          v-model="activeTab"
          :items="tabItems"
          :unmount-on-hide="false"
          variant="link"
          class="w-full"
          :ui="{ trigger: 'cursor-pointer' }"
        >
          <!-- Holdings -->
          <template #holdings>
            <div class="space-y-3 pt-2">
              <div class="flex items-center justify-between gap-2 sticky top-0 z-10 bg-default py-2">
                <InvestorQuarterPicker
                  :quarters="quarters"
                  :year="selectedYear"
                  :quarter="selectedQuarter"
                  @select="selectQuarter"
                />
                <USelect
                  :model-value="holdingsOrderBy"
                  :items="holdingsSortItems"
                  value-key="value"
                  icon="i-lucide-arrow-up-down"
                  size="sm"
                  class="min-w-36 cursor-pointer"
                  @update:model-value="setHoldingsSort"
                />
              </div>

              <!-- Skeleton only on first load; refetches keep showing current data -->
              <InvestorListSkeleton v-if="(holdingsStatus === 'pending' || holdingsStatus === 'idle') && holdings.length === 0" />
              <ErrorState
                v-else-if="holdingsStatus === 'error'"
                :retry="refreshHoldings"
              />
              <EmptyState
                v-else-if="holdings.length === 0"
                :title="$t('investors.detail.noHoldings.title')"
                :description="$t('investors.detail.noHoldings.description')"
                icon="i-lucide-briefcase"
              />
              <template v-else>
                <InvestorHoldingsList
                  :positions="holdings"
                  :slug="slug"
                />
                <div
                  v-if="holdingsTotalPages > 1"
                  class="flex justify-center pt-1"
                >
                  <UPagination
                    :page="holdingsPage"
                    :total="totalHoldings"
                    :items-per-page="HOLDINGS_PAGE_SIZE"
                    @update:page="holdingsPage = $event"
                  />
                </div>
              </template>
            </div>
          </template>

          <!-- Activity — full cross-stock transaction feed (all quarters) -->
          <template #activity>
            <div class="space-y-3 pt-2">
              <div class="flex justify-end">
                <USelect
                  :model-value="transactionsOrderBy"
                  :items="transactionsSortItems"
                  value-key="value"
                  icon="i-lucide-arrow-up-down"
                  size="sm"
                  class="min-w-44 cursor-pointer"
                  @update:model-value="setTransactionsSort"
                />
              </div>

              <!-- Skeleton only on first load; refetches keep showing current data -->
              <InvestorListSkeleton v-if="(transactionsStatus === 'pending' || transactionsStatus === 'idle') && transactions.length === 0" />
              <ErrorState
                v-else-if="transactionsStatus === 'error'"
                :retry="refreshTransactions"
              />
              <EmptyState
                v-else-if="transactions.length === 0"
                :title="$t('investors.activity.empty.title')"
                :description="$t('investors.activity.empty.description')"
                icon="i-lucide-activity"
              />
              <template v-else>
                <InvestorTransactionList
                  :transactions="transactions"
                  @select="openStock"
                />
                <div
                  v-if="transactionsTotalPages > 1"
                  class="flex justify-center pt-1"
                >
                  <UPagination
                    :page="transactionsPage"
                    :total="transactionsTotal"
                    :items-per-page="TRANSACTIONS_PAGE_SIZE"
                    @update:page="transactionsPage = $event"
                  />
                </div>
              </template>
            </div>
          </template>
        </UTabs>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { HOLDINGS_PAGE_SIZE, HOLDINGS_SORTS } from '~/composables/useInvestorHoldings'
import { TRANSACTIONS_PAGE_SIZE, TRANSACTION_SORTS } from '~/composables/useInvestorTransactions'

definePageMeta({ layout: 'default' })

const { t } = useI18n()
const route = useRoute()
const slug = computed(() => route.params.slug as string)

const {
  detail,
  quarters,
  performance,
  status: profileStatus,
  selectedYear,
  selectedQuarter,
  selectQuarter,
  refresh: refreshProfile,
} = useInvestorProfile(slug)

// Per-quarter returns vs S&P (BE-pending endpoint — slug-seeded demo data,
// flagged with a badge, until it ships).
const { points: quarterlyPoints, usingMock: quarterlyDemo, status: quarterlyStatus }
  = useInvestorQuarterlyPerformance(slug)

// First-fetch skeleton (idle ≡ pending) — never flash the empty state before the response.
const quarterlyPending = computed(
  () => quarterlyStatus.value === 'pending' || quarterlyStatus.value === 'idle',
)

// Full portfolio (Holdings tab + allocation/panel source).
const {
  positions: holdings,
  sectors,
  totalPositions: totalHoldings,
  totalPages: holdingsTotalPages,
  page: holdingsPage,
  orderBy: holdingsOrderBy,
  status: holdingsStatus,
  setSort: setHoldingsSort,
  refresh: refreshHoldings,
} = useInvestorHoldings(slug, selectedYear, selectedQuarter)

// The allocation donut is fed by the holdings snapshot, which resolves after
// the profile — skeleton the donut card until the first snapshot lands (idle ≡ pending).
const sectorsPending = computed(
  () =>
    (holdingsStatus.value === 'pending' || holdingsStatus.value === 'idle')
    && sectors.value.length === 0,
)

// Activity tab — the full cross-stock transaction feed (every quarter), not
// scoped to the selected snapshot quarter. Backed by /investors/{slug}/transactions.
const {
  items: transactions,
  totalItems: transactionsTotal,
  totalPages: transactionsTotalPages,
  page: transactionsPage,
  orderBy: transactionsOrderBy,
  status: transactionsStatus,
  setSort: setTransactionsSort,
  refresh: refreshTransactions,
} = useInvestorTransactions(slug)

const transactionsSortItems = computed(() =>
  TRANSACTION_SORTS.map(sort => ({ label: t(sort.labelKey), value: sort.value as string })),
)

// Breadcrumb: list → current investor. Doubles as the way back to the list
// (the standalone back-link was removed to keep content at the top).
const breadcrumbItems = computed(() => [
  { label: t('investors.title'), icon: 'i-lucide-users', to: '/investors' },
  { label: detail.value?.displayName ?? '' },
])

const activeTab = ref<'holdings' | 'activity'>('holdings')
const tabItems = computed(() => [
  { label: t('investors.tabs.holdings'), value: 'holdings', slot: 'holdings', icon: 'i-lucide-briefcase' },
  { label: t('investors.tabs.activity'), value: 'activity', slot: 'activity', icon: 'i-lucide-activity' },
])

const holdingsSortItems = computed(() =>
  HOLDINGS_SORTS.map(sort => ({ label: t(sort.labelKey), value: sort.value as string })),
)

// Activity feed rows drill through to the stock detail page.
function openStock(key: string) {
  navigateTo(`/stocks/${key}`)
}

useSeoMeta({
  title: () =>
    detail.value
      ? (detail.value.filerName && detail.value.filerName !== detail.value.displayName
          ? `${detail.value.displayName} (${detail.value.filerName})`
          : detail.value.displayName)
      : t('investors.title'),
  description: () =>
    detail.value
      ? t('investors.detail.metaDescription', { name: detail.value.displayName })
      : t('investors.subtitle'),
  ogTitle: () =>
    detail.value
      ? `${detail.value.displayName} | MarketPal`
      : `${t('investors.title')} | MarketPal`,
  ogDescription: () =>
    detail.value
      ? t('investors.detail.metaDescription', { name: detail.value.displayName })
      : t('investors.subtitle'),
})
</script>
