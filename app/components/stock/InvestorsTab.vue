<template>
  <div class="pt-2">
    <!-- First request per (stock, quarter) lazily imports from FMP — can take
         tens of seconds for mega-caps; subsequent visits are served from the DB. -->
    <div
      v-if="status === 'pending' || status === 'idle'"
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
        v-for="n in 8"
        :key="n"
        class="h-10 w-full rounded"
      />
    </div>
    <ErrorState
      v-else-if="status === 'error'"
      :retry="refresh"
    />
    <EmptyState
      v-else-if="items.length === 0"
      :title="$t('investors.stockTab.empty.title')"
      :description="$t('investors.stockTab.empty.description')"
      icon="i-lucide-building-2"
    />

    <div
      v-else
      class="space-y-5"
    >
      <!-- ── Header: title + quarter ── -->
      <h3 class="text-sm font-semibold text-highlighted">
        {{ $t('investors.stockTab.title') }}
        <span class="text-xs font-normal text-dimmed ml-1">
          Q{{ data?.quarter }} {{ data?.year }}
        </span>
      </h3>

      <!-- ── All-institutions summary strip (FMP's true aggregate) ── -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div class="rounded-lg bg-elevated px-3 py-2">
          <StockStatItem
            :label="$t('investors.allHolders.ownershipPercent')"
            :value="formatPercent(summaryStats.ownershipPct, 1)"
          />
        </div>
        <div class="rounded-lg bg-elevated px-3 py-2">
          <StockStatItem
            :label="$t('investors.allHolders.holders')"
            :value="formatInteger(summaryStats.holders)"
          />
        </div>
        <div class="rounded-lg bg-elevated px-3 py-2">
          <StockStatItem
            :label="$t('investors.allHolders.totalInvested')"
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

      <!-- Institutional-ownership trend — ALL institutions, all quarters. -->
      <InvestorOwnershipTrendChart :points="historyPoints" />

      <!-- Reverse-13F holders, paged by position value desc -->
      <InvestorHoldersTable :rows="allRows" />
      <div
        v-if="totalPages > 1"
        class="flex justify-center pt-1"
      >
        <UPagination
          :page="page"
          :total="totalItems"
          :items-per-page="ALL_INVESTORS_PAGE_SIZE"
          @update:page="page = $event"
        />
      </div>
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

// ALL institutional holders (reverse 13F) — the only view. No featured/all toggle.
const alwaysEnabled = ref(true)
const {
  data,
  items,
  summary,
  totalItems,
  totalPages,
  page,
  status,
  refresh,
} = useStockAllInvestors(symbolRef, alwaysEnabled)

// ALL-institutions ownership trend (separate endpoint) for the chart.
const { points: historyPoints } = useStockOwnershipHistory(symbolRef)

// ── Summary tiles — FMP's true all-institutions aggregate ──
const summaryStats = computed(() => {
  const s = summary.value
  return {
    ownershipPct: s?.ownershipPercent ?? null,
    holders: s?.investorsHolding ?? null,
    totalInvested: s?.totalInvested ?? null,
    positive: (s?.newPositions ?? 0) + (s?.increasedPositions ?? 0),
    negative: (s?.reducedPositions ?? 0) + (s?.closedPositions ?? 0),
  }
})

// ── Normalized rows for the shared holders table ──
const allRows = computed<HolderRow[]>(() =>
  items.value.map(p => ({
    slug: p.slug,
    // BE backfills most blank names from the filer list; this covers the rare
    // holder whose CIK isn't in it either, so we never render an empty row.
    name: p.displayName ?? (p.investorName?.trim() || t('investors.allHolders.unknownHolder')),
    ownershipPct: p.ownershipPct,
    shares: p.shares,
    valueUsd: p.valueUsd,
    sharesDelta: p.sharesDelta,
    isNew: p.isNew,
    isSoldOut: p.isSoldOut,
  })),
)
</script>
