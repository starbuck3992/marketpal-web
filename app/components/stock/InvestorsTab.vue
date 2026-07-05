<template>
  <div class="pt-2">
    <InvestorStockTabSkeleton v-if="status === 'pending' || status === 'idle'" />
    <ErrorState
      v-else-if="status === 'error'"
      :retry="refresh"
    />
    <EmptyState
      v-else-if="investors.length === 0"
      :title="$t('investors.stockTab.empty.title')"
      :description="$t('investors.stockTab.empty.description')"
      icon="i-lucide-building-2"
    />

    <div
      v-else
      class="space-y-5"
    >
      <!-- ── Shared header: title + quarter + mode toggle ── -->
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <h3 class="text-sm font-semibold text-highlighted">
          {{ $t('investors.stockTab.title') }}
          <span class="text-xs font-normal text-dimmed ml-1">
            Q{{ data?.quarter }} {{ data?.year }}
          </span>
        </h3>
        <ViewToggle
          v-model="holderMode"
          :items="holderModeItems"
        />
      </div>

      <!-- ── Shared summary strip (both modes): the TRUE all-institutions summary
           once loaded, curated-set aggregates until then (see summaryStats) ── -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div class="rounded-lg bg-elevated px-3 py-2">
          <StockStatItem
            :label="$t(summaryStats.curated ? 'investors.allHolders.ownershipPercentFeatured' : 'investors.allHolders.ownershipPercent')"
            :value="formatPercent(summaryStats.ownershipPct, 1)"
          />
        </div>
        <div class="rounded-lg bg-elevated px-3 py-2">
          <StockStatItem
            :label="$t(summaryStats.curated ? 'investors.allHolders.holdersFeatured' : 'investors.allHolders.holders')"
            :value="formatInteger(summaryStats.holders)"
          />
        </div>
        <div class="rounded-lg bg-elevated px-3 py-2">
          <StockStatItem
            :label="$t(summaryStats.curated ? 'investors.allHolders.totalInvestedFeatured' : 'investors.allHolders.totalInvested')"
            :value="formatCompact(summaryStats.totalInvested, 'USD')"
          />
        </div>
        <div class="rounded-lg bg-elevated px-3 py-2">
          <StockStatItem :label="$t('investors.allHolders.activity')">
            <span class="tabular-nums text-xs">
              <span class="text-success-600 dark:text-success-400">
                +{{ formatInteger(summaryStats.positive) }}
              </span>
              <span class="text-dimmed"> / </span>
              <span class="text-error-600 dark:text-error-400">
                −{{ formatInteger(summaryStats.negative) }}
              </span>
            </span>
          </StockStatItem>
        </div>
      </div>

      <!-- ── All-institutions mode (reverse 13F, paged) ── -->
      <template v-if="holderMode === 'all'">
        <!-- First request per (stock, quarter) lazily imports from FMP — slow -->
        <div
          v-if="allStatus === 'pending' || allStatus === 'idle'"
          class="space-y-3"
        >
          <p class="text-xs text-dimmed flex items-center gap-2">
            <UIcon
              name="i-lucide-loader-2"
              class="size-3.5 animate-spin"
            />
            {{ $t('investors.allHolders.loadingHint') }}
          </p>
          <USkeleton
            v-for="n in 6"
            :key="n"
            class="h-10 w-full rounded"
          />
        </div>
        <ErrorState
          v-else-if="allStatus === 'error'"
          :retry="refreshAll"
        />
        <EmptyState
          v-else-if="allItems.length === 0"
          :title="$t('investors.stockTab.empty.title')"
          :description="$t('investors.stockTab.empty.description')"
          icon="i-lucide-building-2"
        />
        <template v-else>
          <InvestorHoldersTable :rows="allRows" />
          <div
            v-if="allTotalPages > 1"
            class="flex justify-center pt-1"
          >
            <UPagination
              :page="allPage"
              :total="allTotalItems"
              :items-per-page="ALL_INVESTORS_PAGE_SIZE"
              @update:page="allPage = $event"
            />
          </div>
        </template>
      </template>

      <!-- ── Featured (curated) mode ── -->
      <template v-else>
        <!-- Institutional-ownership trend (BE-pending; demo data until history lands) -->
        <InvestorOwnershipTrendChart
          :points="historyPoints"
          :demo="usingMockHistory"
        />

        <!-- Buyers vs sellers aggregate -->
        <div class="rounded-xl bg-elevated p-4">
          <p class="text-xs font-medium text-muted mb-3">
            {{ $t('investors.stockTab.activityThisQuarter') }}
          </p>
          <div class="flex h-2.5 rounded-full overflow-hidden bg-default mb-3">
            <div
              v-for="seg in activitySegments"
              :key="seg.key"
              :class="seg.class"
              :style="{ width: `${seg.pct}%` }"
            />
          </div>
          <div class="flex flex-wrap gap-x-4 gap-y-1.5">
            <div
              v-for="seg in activitySegments"
              :key="seg.key"
              class="flex items-center gap-1.5 text-xs"
            >
              <span
                class="size-2.5 rounded-full"
                :class="seg.class"
              />
              <span class="text-muted">{{ seg.label }}</span>
              <span class="font-semibold text-highlighted tabular-nums">{{ seg.count }}</span>
            </div>
          </div>
        </div>

        <!-- Biggest curated holders -->
        <InvestorHoldersTable :rows="featuredRows" />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { HolderRow } from '~/components/investor/HoldersTable.vue'
import { ALL_INVESTORS_PAGE_SIZE } from '~/composables/useStockAllInvestors'

const props = defineProps<{
  symbol: string
}>()

const { t } = useI18n()
const { formatCompact, formatInteger, formatPercent } = useFormatters()

const symbolRef = toRef(props, 'symbol')
const {
  data,
  investors,
  biggestHolders,
  buyersVsSellers,
  pctHeldByInstitutions,
  historyPoints,
  usingMockHistory,
  status,
  refresh,
} = useStockInvestors(symbolRef)

// ── Featured (curated) vs ALL institutional holders (reverse 13F) ──
const holderMode = ref<'tracked' | 'all'>('tracked')
const holderModeItems = computed(() => [
  { label: t('investors.allHolders.modeTracked'), value: 'tracked', icon: 'i-lucide-star' },
  { label: t('investors.allHolders.modeAll'), value: 'all', icon: 'i-lucide-building-2' },
])

const allEnabled = computed(() => holderMode.value === 'all')
const {
  items: allItems,
  summary: allSummary,
  totalItems: allTotalItems,
  totalPages: allTotalPages,
  page: allPage,
  status: allStatus,
  refresh: refreshAll,
} = useStockAllInvestors(symbolRef, allEnabled)

// ── Shared summary strip ──
// Prefer FMP's true all-institutions summary once loaded (it persists after a
// visit to the "all" mode — no extra fetch in Featured mode, the first /all
// request is a slow lazy import we don't want to trigger from here). Until
// then, fall back to the same four stats aggregated over the curated set.
const summaryStats = computed(() => {
  const s = allSummary.value
  if (s) {
    return {
      // curated=false → tiles carry the all-institutions labels
      curated: false,
      ownershipPct: s.ownershipPercent,
      holders: s.investorsHolding,
      totalInvested: s.totalInvested,
      positive: (s.newPositions ?? 0) + (s.increasedPositions ?? 0),
      negative: (s.reducedPositions ?? 0) + (s.closedPositions ?? 0),
    }
  }
  // Curated-set aggregates are a DIFFERENT statistic (e.g. ~2 % held by our
  // featured investors vs ~58 % by all institutions) — the tiles must say so,
  // otherwise the number silently jumps when the true summary loads.
  const { buyers, sellers, opened, exited, total } = buyersVsSellers.value
  return {
    curated: true,
    ownershipPct: pctHeldByInstitutions.value,
    holders: total,
    totalInvested: investors.value.reduce((sum, i) => sum + (i.valueUsd ?? 0), 0),
    positive: opened + buyers,
    negative: sellers + exited,
  }
})

// ── Normalized rows for the shared holders table ──
const featuredRows = computed<HolderRow[]>(() =>
  biggestHolders.value.map(p => ({
    slug: p.slug,
    name: p.displayName,
    subName: p.filerName,
    heldSinceQuarter: p.firstAddedQuarter,
    ownershipPct: p.ownershipPct ?? null,
    shares: p.shares,
    valueUsd: p.valueUsd,
    sharesDelta: p.sharesDelta,
    isNew: p.isNew,
    isSoldOut: p.isSoldOut,
    action: p.action,
  })),
)

const allRows = computed<HolderRow[]>(() =>
  allItems.value.map(p => ({
    slug: p.slug,
    name: p.displayName ?? p.investorName,
    ownershipPct: p.ownershipPct,
    shares: p.shares,
    valueUsd: p.valueUsd,
    sharesDelta: p.sharesDelta,
    isNew: p.isNew,
    isSoldOut: p.isSoldOut,
  })),
)

const activitySegments = computed(() => {
  const { buyers, sellers, opened, exited, total } = buyersVsSellers.value
  const pct = (n: number) => (total > 0 ? (n / total) * 100 : 0)
  return [
    { key: 'opened', label: t('investors.action.new'), count: opened, pct: pct(opened), class: 'bg-primary-500' },
    { key: 'buyers', label: t('investors.stockTab.added'), count: buyers, pct: pct(buyers), class: 'bg-success-500' },
    { key: 'sellers', label: t('investors.stockTab.reduced'), count: sellers, pct: pct(sellers), class: 'bg-error-500' },
    { key: 'exited', label: t('investors.action.soldOut'), count: exited, pct: pct(exited), class: 'bg-dimmed' },
  ]
})
</script>
