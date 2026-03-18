<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <div
    v-else-if="data?.length"
    class="space-y-4 pt-4"
  >
    <!-- Buy / Sell summary badges -->
    <div class="flex items-center gap-2">
      <span
        class="inline-flex items-center gap-1.5 rounded-full bg-success-50 dark:bg-success-900/20 px-2.5 py-1 text-xs font-medium text-success-600 dark:text-success-400"
      >
        <UIcon
          name="i-lucide-arrow-up"
          class="size-3"
        />
        {{ buyLabel }}
      </span>
      <span
        class="inline-flex items-center gap-1.5 rounded-full bg-error-50 dark:bg-error-900/20 px-2.5 py-1 text-xs font-medium text-error-600 dark:text-error-400"
      >
        <UIcon
          name="i-lucide-arrow-down"
          class="size-3"
        />
        {{ sellLabel }}
      </span>
    </div>

    <!-- Table -->
    <div class="overflow-x-auto">
      <UTable
        v-model:sorting="sorting"
        :data="data"
        :columns="columns"
        class="w-full"
      >
        <template #date-cell="{ row }">
          <span class="text-muted whitespace-nowrap">{{
            formatDate(row.original.transactionDate)
          }}</span>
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
            :class="
              row.original.acquisitionOrDisposition === 'A'
                ? 'text-success-600 dark:text-success-400'
                : 'text-error-600 dark:text-error-400'
            "
          >
            <UIcon
              :name="
                row.original.acquisitionOrDisposition === 'A'
                  ? 'i-lucide-arrow-up'
                  : 'i-lucide-arrow-down'
              "
              class="size-3"
            />
            {{
              row.original.acquisitionOrDisposition === 'A'
                ? $t('stockDetail.insiders.buy')
                : $t('stockDetail.insiders.sell')
            }}
          </span>
        </template>

        <template #shares-cell="{ row }">
          <span class="tabular-nums text-toned">{{
            formatInteger(row.original.securitiesTransacted)
          }}</span>
        </template>

        <template #price-cell="{ row }">
          <span class="tabular-nums text-toned">{{
            formatPrice(row.original.price, props.currency)
          }}</span>
        </template>

        <template #value-cell="{ row }">
          <span class="tabular-nums text-toned">
            {{
              formatCompact(row.original.securitiesTransacted * row.original.price, props.currency)
            }}
          </span>
        </template>

        <template #filing-cell="{ row }">
          <a
            :href="row.original.url"
            target="_blank"
            class="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300"
          >
            <UIcon
              name="i-lucide-external-link"
              class="size-3.5"
            />
          </a>
        </template>
      </UTable>
    </div>
  </div>
  <EmptyState
    v-else
    icon="i-lucide-user-check"
  />
</template>

<script setup lang="ts">
import { h } from 'vue'
import type { InsiderTrade } from '~/types/api-models'
import type { SortingState, Column } from '@tanstack/vue-table'
import SortableHeader from '~/components/SortableHeader.vue'

const props = defineProps<{ symbol: string, currency: string }>()

const config = useRuntimeConfig()
const { t } = useI18n()
const { formatPrice, formatCompact, formatInteger, formatDate } = useFormatters()

const sorting = ref<SortingState>([{ id: 'date', desc: true }])

const key = computed(() => `insider-trading-${props.symbol}`)

const { data, error, status, refresh } = useLazyFetch<InsiderTrade[]>(
  () => `/stocks/${props.symbol}/insider-trading?page=0&limit=10`,
  {
    baseURL: config.public.apiBase,
    key: key.value,
    getCachedData: (k, nuxtApp) => nuxtApp.payload.data[k] ?? nuxtApp.static.data[k],
  },
)

const buyCount = computed(
  () => data.value?.filter(t => t.acquisitionOrDisposition === 'A').length ?? 0,
)
const sellCount = computed(
  () => data.value?.filter(t => t.acquisitionOrDisposition === 'D').length ?? 0,
)

function czPlural(n: number, one: string, few: string, many: string) {
  if (n === 1) return one
  if (n >= 2 && n <= 4) return few
  return many
}

const buyLabel = computed(
  () =>
    `${buyCount.value} ${czPlural(buyCount.value, t('stockDetail.insiders.buySingular'), t('stockDetail.insiders.buyFew'), t('stockDetail.insiders.buyMany'))}`,
)
const sellLabel = computed(
  () =>
    `${sellCount.value} ${czPlural(sellCount.value, t('stockDetail.insiders.sellSingular'), t('stockDetail.insiders.sellFew'), t('stockDetail.insiders.sellMany'))}`,
)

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
    accessorKey: 'securitiesTransacted',
    header: sortableHeader(t('stockDetail.insiders.shares'), 'right'),
    id: 'shares',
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
