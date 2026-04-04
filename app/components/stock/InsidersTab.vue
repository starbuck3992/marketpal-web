<template>
  <TabSkeleton v-if="!hasLoaded && (status === 'idle' || status === 'pending')" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <div v-else class="space-y-4 pt-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <div class="flex items-center gap-2 flex-wrap">
        <span
          class="inline-flex items-center gap-1.5 rounded-full bg-success-50 dark:bg-success-900/20 px-2.5 py-1 text-xs font-medium text-success-600 dark:text-success-400"
        >
          <UIcon name="i-lucide-arrow-up" class="size-3" />
          {{ buyLabel }}
        </span>
        <span
          class="inline-flex items-center gap-1.5 rounded-full bg-error-50 dark:bg-error-900/20 px-2.5 py-1 text-xs font-medium text-error-600 dark:text-error-400"
        >
          <UIcon name="i-lucide-arrow-down" class="size-3" />
          {{ sellLabel }}
        </span>
        <span
          v-for="tt in txTypeSummary"
          :key="tt.type"
          class="inline-flex items-center gap-1 rounded-full bg-accented px-2.5 py-1 text-xs font-medium text-muted"
        >
          <UIcon :name="tt.icon" class="size-3" />
          {{ tt.count }} {{ tt.label }}
        </span>
      </div>
      <div class="flex items-center gap-2 self-end sm:self-auto shrink-0">
        <ViewToggle
          v-model="insiderRange"
          :items="INSIDER_RANGE_ITEMS"
        />
        <ViewToggle v-model="viewMode" />
      </div>
    </div>

    <div v-if="status === 'pending'" class="flex items-center justify-center py-16">
      <UIcon name="i-lucide-loader-2" class="size-5 animate-spin text-dimmed" />
    </div>
    <template v-else-if="data?.length">
      <template v-if="viewMode === 'chart'">
        <ChartCard :title="t('stockDetail.insiders.chartTitle')">
          <div v-if="priceStatus === 'pending' || priceStatus === 'idle'" class="h-[320px]">
            <USkeleton class="w-full h-full rounded" />
          </div>
          <DeferredChart v-else :option="chartOption" height="320px" />
        </ChartCard>
      </template>

      <template v-else>
        <div class="overflow-x-auto">
          <UTable v-model:sorting="sorting" :data="data" :columns="columns" class="w-full">
            <template #date-cell="{ row }">
              <span class="text-muted whitespace-nowrap">
                {{ formatDate(row.original.transactionDate) }}
              </span>
            </template>

            <template #insider-cell="{ row }">
              <div>
                <p class="text-highlighted font-medium">
                  {{ row.original.reportingName }}
                </p>
                <p class="text-[11px] text-dimmed">
                  {{ row.original.typeOfOwner }}
                </p>
              </div>
            </template>

            <template #type-cell="{ row }">
              <span
                class="inline-flex items-center gap-1 text-xs font-medium"
                :class="isBuy(row.original) ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400'"
              >
                <UIcon
                  :name="isBuy(row.original) ? 'i-lucide-arrow-up' : 'i-lucide-arrow-down'"
                  class="size-3"
                />
                {{ isBuy(row.original) ? $t('stockDetail.insiders.buy') : $t('stockDetail.insiders.sell') }}
              </span>
            </template>

            <template #txType-cell="{ row }">
              <span class="inline-flex items-center gap-1 text-xs text-muted whitespace-nowrap">
                <UIcon
                  :name="getTxType(row.original.transactionType).icon"
                  class="size-3"
                />
                {{ getTxType(row.original.transactionType).label }}
              </span>
            </template>

            <template #shares-cell="{ row }">
              <span class="tabular-nums text-toned">
                {{ formatInteger(row.original.securitiesTransacted) }}
              </span>
            </template>

            <template #pctHoldings-cell="{ row }">
              <span
                v-if="pctHoldingsCache.get(row.index) != null"
                class="tabular-nums text-xs"
                :class="isBuy(row.original) ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400'"
              >
                {{ formatPercent(pctHoldingsCache.get(row.index)!) }}
              </span>
              <span v-else class="text-dimmed">--</span>
            </template>

            <template #price-cell="{ row }">
              <span class="tabular-nums text-toned">
                {{ formatPrice(row.original.price, props.currency) }}
              </span>
            </template>

            <template #marketPrice-cell="{ row }">
              <span class="tabular-nums text-toned">
                {{ closePriceCache.get(row.index) != null
                  ? formatPrice(closePriceCache.get(row.index)!, props.currency)
                  : '--'
                }}
              </span>
            </template>

            <template #value-cell="{ row }">
              <span class="tabular-nums text-toned">
                {{
                  formatCompact(
                    row.original.securitiesTransacted * row.original.price,
                    props.currency,
                  )
                }}
              </span>
            </template>

            <template #filing-cell="{ row }">
              <a
                :href="row.original.url"
                target="_blank"
                class="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300"
              >
                <UIcon name="i-lucide-external-link" class="size-3.5" />
              </a>
            </template>
          </UTable>
        </div>
      </template>
    </template>
    <EmptyState v-else icon="i-lucide-user-check" />
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import type { InsiderTrade } from '~/types/api-models'
import type { SortingState, Column } from '@tanstack/vue-table'
import SortableHeader from '~/components/SortableHeader.vue'

const props = defineProps<{ symbol: string, currency: string }>()

const { t } = useI18n()
const symbolRef = toRef(props, 'symbol')
const currencyRef = toRef(props, 'currency')

const insiderRange = ref('3M')

const {
  data,
  error,
  status,
  refresh,
  hasLoaded,
  priceStatus,
  isBuy,
  pctOfHoldings,
  getTxType,
  resolveClose,
  toDateKey,
  priceData,
  pctHoldingsCache,
  closePriceCache,
  buyLabel,
  sellLabel,
  txTypeSummary,
  formatPrice,
  formatCompact,
  formatInteger,
  formatDate,
  formatPercent,
} = useInsiderData(symbolRef, currencyRef, insiderRange)

const { chartOption } = useInsiderChart({
  data,
  priceData,
  resolveClose,
  pctOfHoldings,
  toDateKey,
  currency: currencyRef,
})

const viewMode = ref<'chart' | 'table'>('chart')
const sorting = ref<SortingState>([{ id: 'date', desc: true }])

function sortableHeader(label: string, align: 'left' | 'right' = 'left') {
  return ({ column }: { column: Column<InsiderTrade, unknown> }) =>
    h(SortableHeader, { column, label, align })
}

const columns = [
  {
    accessorKey: 'transactionDate',
    header: sortableHeader(t('stockDetail.insiders.date')),
    id: 'date',
    enableSorting: true,
    sortingFn: 'datetime' as const,
  },
  {
    accessorKey: 'reportingName',
    header: t('stockDetail.insiders.insider'),
    id: 'insider',
    enableSorting: false,
  },
  {
    accessorKey: 'acquisitionOrDisposition',
    header: sortableHeader(t('stockDetail.insiders.type')),
    id: 'type',
    enableSorting: true,
  },
  {
    accessorKey: 'transactionType',
    header: t('stockDetail.insiders.transactionType'),
    id: 'txType',
    enableSorting: false,
  },
  {
    accessorKey: 'securitiesTransacted',
    header: sortableHeader(t('stockDetail.insiders.shares'), 'right'),
    id: 'shares',
    enableSorting: true,
    sortDescFirst: true,
    meta: { class: { td: 'text-right', th: 'text-right' } },
  },
  {
    id: 'pctHoldings',
    header: sortableHeader(t('stockDetail.insiders.pctHoldings'), 'right'),
    accessorFn: (row: InsiderTrade) => pctOfHoldings(row),
    enableSorting: true,
    sortDescFirst: true,
    meta: { class: { td: 'text-right', th: 'text-right' } },
  },
  {
    accessorKey: 'price',
    header: sortableHeader(t('stockDetail.insiders.price'), 'right'),
    id: 'price',
    enableSorting: true,
    sortDescFirst: true,
    meta: { class: { td: 'text-right', th: 'text-right' } },
  },
  {
    id: 'marketPrice',
    header: sortableHeader(t('stockDetail.insiders.marketPrice'), 'right'),
    accessorFn: (row: InsiderTrade) => resolveClose(row.transactionDate),
    enableSorting: true,
    sortDescFirst: true,
    meta: { class: { td: 'text-right', th: 'text-right' } },
  },
  {
    id: 'value',
    header: sortableHeader(t('stockDetail.insiders.value'), 'right'),
    accessorFn: (row: InsiderTrade) => row.securitiesTransacted * row.price,
    enableSorting: true,
    sortDescFirst: true,
    meta: { class: { td: 'text-right', th: 'text-right' } },
  },
  {
    id: 'filing',
    header: '',
    accessorKey: 'url',
    enableSorting: false,
    meta: { class: { td: 'text-center w-10', th: 'w-10' } },
  },
]
</script>
