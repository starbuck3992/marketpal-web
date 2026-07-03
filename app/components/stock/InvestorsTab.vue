<template>
  <div class="pt-2">
    <TabSkeleton v-if="status === 'pending' || status === 'idle'" />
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
      <!-- Quarter + holder count -->
      <div class="flex items-center justify-between gap-2 flex-wrap">
        <h3 class="text-sm font-semibold text-highlighted">
          {{ $t('investors.stockTab.title') }}
          <span class="text-xs font-normal text-dimmed ml-1">
            Q{{ data?.quarter }} {{ data?.year }}
          </span>
        </h3>
        <div class="flex items-center gap-3">
          <span
            v-if="pctHeldByInstitutions != null"
            class="text-xs text-muted"
          >
            {{ $t('investors.stockTab.pctHeldByInstitutions') }}:
            <strong class="text-highlighted tabular-nums">{{ formatPercent(pctHeldByInstitutions, 1) }}</strong>
          </span>
          <span class="text-xs text-muted">
            {{ $t('investors.stockTab.holderCount', { count: buyersVsSellers.total }) }}
          </span>
        </div>
      </div>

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

      <!-- Biggest holders -->
      <UTable
        :data="biggestHolders"
        :columns="columns"
      >
        <template #investor-cell="{ row }">
          <NuxtLink
            :to="`/investors/${row.original.slug}`"
            class="flex items-center gap-3 min-w-0 cursor-pointer"
          >
            <InvestorAvatar
              :name="row.original.displayName"
              class="size-8 text-xs"
            />
            <div class="min-w-0">
              <p class="text-sm font-semibold text-highlighted leading-tight whitespace-nowrap">
                {{ row.original.displayName }}
              </p>
              <p class="text-xs text-muted truncate leading-tight max-w-40 sm:max-w-56">
                {{ row.original.filerName }}
              </p>
              <p
                v-if="row.original.firstAddedQuarter"
                class="text-[11px] text-dimmed leading-tight"
              >
                {{ $t('investors.stockTab.heldSince', { quarter: row.original.firstAddedQuarter }) }}
              </p>
            </div>
          </NuxtLink>
        </template>

        <template #owned-cell="{ row }">
          <span class="text-sm tabular-nums text-muted">{{ formatPercent(row.original.ownershipPct ?? null, 2) }}</span>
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

        <template #shares-cell="{ row }">
          <span class="text-sm tabular-nums text-highlighted">{{ formatInteger(row.original.shares) }}</span>
        </template>

        <template #value-cell="{ row }">
          <span class="text-sm font-medium tabular-nums text-highlighted">{{ formatCompact(row.original.valueUsd, 'USD') }}</span>
        </template>

        <template #weight-cell="{ row }">
          <span class="text-sm tabular-nums text-muted">{{ formatPercent(row.original.weightPct, 1) }}</span>
        </template>
      </UTable>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { StockInvestorPosition } from '~/types/api-models'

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
  hasOwnership,
  historyPoints,
  usingMockHistory,
  status,
  refresh,
} = useStockInvestors(symbolRef)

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

const rightAlign = { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' }

const columns = computed<TableColumn<StockInvestorPosition>[]>(() => [
  { id: 'investor', header: t('investors.stockTab.columns.investor') },
  {
    id: 'activity',
    header: t('investors.columns.activity'),
    meta: { class: { th: 'text-center', td: 'text-center' } },
  },
  // Per-holder ownership % — only when the BE enrichment is present.
  ...(hasOwnership.value
    ? [{ id: 'owned', header: t('investors.stockTab.columns.owned'), meta: { class: rightAlign } }]
    : []),
  { id: 'shares', header: t('investors.columns.shares'), meta: { class: rightAlign } },
  { id: 'value', header: t('investors.columns.value'), meta: { class: rightAlign } },
  { id: 'weight', header: t('investors.stockTab.columns.portfolioWeight'), meta: { class: rightAlign } },
])
</script>
