<template>
  <UTable
    v-model:expanded="expanded"
    :data="positions"
    :columns="columns"
    :column-pinning="{ left: ['stock'] }"
    :ui="{
      th: 'px-2.5 py-2.5 text-xs whitespace-nowrap',
      td: 'px-2.5 py-2.5',
    }"
    @select="onSelect"
  >
    <template #stock-cell="{ row }">
      <div class="flex items-center gap-2 min-w-0">
        <UIcon
          name="i-lucide-chevron-right"
          class="size-4 text-dimmed shrink-0 transition-transform duration-200"
          :class="{ 'rotate-90': row.getIsExpanded() }"
        />
        <StockLogo
          :symbol="row.original.ticker ?? row.original.symbol ?? '?'"
          :url="row.original.logoUrl"
          class="size-7! text-xs shrink-0"
        />
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-1.5">
            <span class="text-sm font-semibold text-highlighted leading-tight whitespace-nowrap">
              {{ row.original.ticker ?? row.original.symbol }}
            </span>
            <span
              v-if="isOption(row.original)"
              class="text-[10px] font-semibold uppercase tracking-wide text-dimmed"
            >
              {{ row.original.putCallShare }}
            </span>
          </div>
          <p class="text-xs text-muted truncate leading-tight max-w-36 xl:max-w-44">
            {{ row.original.nameOfIssuer }}
          </p>
        </div>
      </div>
    </template>

    <template #weight-cell="{ row }">
      <span class="text-sm font-medium text-highlighted tabular-nums">
        {{ formatPercent(row.original.weightPct, 1) }}
      </span>
    </template>

    <template #activity-cell="{ row }">
      <InvestorActivityLabel
        :action="row.original.action"
        :is-new="row.original.isNew"
        :is-sold-out="row.original.isSoldOut"
        :shares="row.original.shares"
        :shares-delta="row.original.sharesDelta"
      />
    </template>

    <template #value-cell="{ row }">
      <span class="text-sm text-highlighted tabular-nums">
        {{ formatCompact(row.original.currentValueUsd ?? row.original.snapshotValueUsd, 'USD') }}
      </span>
    </template>

    <template #vsBuy-cell="{ row }">
      <InvestorChangePill
        :value="row.original.performanceVsAvgBuy ?? null"
        size="xs"
      />
    </template>

    <template #shares-cell="{ row }">
      <span class="text-xs text-muted tabular-nums">{{ formatInteger(row.original.shares) }}</span>
    </template>

    <template #avgBuy-cell="{ row }">
      <span class="text-xs text-muted tabular-nums">{{ formatPrice(row.original.avgPricePaid, 'USD') }}</span>
    </template>

    <template #repPrice-cell="{ row }">
      <span class="text-xs text-muted tabular-nums">{{ formatPrice(reportedPrice(row.original), 'USD') }}</span>
    </template>

    <template #price-cell="{ row }">
      <span class="text-xs text-muted tabular-nums">{{ formatPrice(row.original.currentPrice, 'USD') }}</span>
    </template>

    <template #vsRep-cell="{ row }">
      <InvestorChangePill
        :value="vsReported(row.original)"
        size="xs"
      />
    </template>

    <template #expanded="{ row }">
      <div class="bg-elevated/40">
        <InvestorHoldingExpanded
          :slug="slug"
          :ticker="keyOf(row.original)"
          :year-low="row.original.yearLow"
          :year-high="row.original.yearHigh"
        />
      </div>
    </template>
  </UTable>
</template>

<script setup lang="ts">
import type { TableColumn, TableRow } from '@nuxt/ui'
import type { FilerHolding } from '~/types/api-models'

const props = defineProps<{
  positions: FilerHolding[]
  slug: string
}>()

const { t } = useI18n()
const { formatPercent, formatInteger, formatCompact, formatPrice } = useFormatters()

const keyOf = (p: FilerHolding) => p.ticker ?? p.symbol ?? p.nameOfIssuer
// Flag option positions (PUT/CALL); plain share holdings carry "SHARE".
const isOption = (p: FilerHolding) =>
  !!p.putCallShare && p.putCallShare.toUpperCase() !== 'SHARE'

// Reported (quarter-end) price: the BE's split-exact FMP price when the filer
// has been resynced, else the ≈ filing value / share count derivation.
const reportedPrice = (p: FilerHolding) =>
  p.reportedPrice
  ?? (p.shares > 0 && p.snapshotValueUsd > 0 ? p.snapshotValueUsd / p.shares : null)

// Current price vs. the reported price — "how has it moved since the filing".
const vsReported = (p: FilerHolding) => {
  const rep = reportedPrice(p)
  if (rep == null || p.currentPrice == null) return null
  return ((p.currentPrice - rep) / rep) * 100
}

// Single-open accordion, keyed by the (positional) row id. Clicking the open
// row collapses it; a snapshot reload resets the expansion.
const expanded = ref<Record<string, boolean>>({})
function onSelect(_event: Event, row: TableRow<FilerHolding>) {
  expanded.value = expanded.value[row.id] ? {} : { [row.id]: true }
}
watch(() => props.positions, () => {
  expanded.value = {}
})

// Right-aligned numeric columns, hidden progressively on smaller screens by
// importance (activity → value/vs-buy → shares/vs-rep → prices).
const right = { th: 'text-right', td: 'text-right' }
const sm = { th: 'text-right hidden sm:table-cell', td: 'text-right hidden sm:table-cell' }
const md = { th: 'text-right hidden md:table-cell', td: 'text-right hidden md:table-cell' }
const lg = { th: 'text-right hidden lg:table-cell', td: 'text-right hidden lg:table-cell' }
const xl = { th: 'text-right hidden xl:table-cell', td: 'text-right hidden xl:table-cell' }

const columns = computed<TableColumn<FilerHolding>[]>(() => [
  { id: 'stock', header: t('investors.columns.holding') },
  { id: 'weight', header: t('investors.columns.portfolioPct'), meta: { class: right } },
  { id: 'activity', header: t('investors.columns.activity'), meta: { class: sm } },
  { id: 'value', header: t('investors.columns.value'), meta: { class: md } },
  { id: 'vsBuy', header: t('investors.columns.vsBuy'), meta: { class: md } },
  { id: 'shares', header: t('investors.columns.shares'), meta: { class: lg } },
  { id: 'avgBuy', header: t('investors.columns.avgBuy'), meta: { class: xl } },
  { id: 'repPrice', header: t('investors.columns.repPrice'), meta: { class: xl } },
  { id: 'price', header: t('investors.columns.currentPrice'), meta: { class: xl } },
  { id: 'vsRep', header: t('investors.columns.vsRep'), meta: { class: lg } },
])
</script>
