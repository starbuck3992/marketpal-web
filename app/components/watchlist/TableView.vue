<template>
  <div class="space-y-3">
    <!-- Toolbar: ticker/name search + column visibility multiselect.
         The column picker only affects the table, so it is hidden on
         mobile where the card layout shows a fixed set of fields. -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <UInput
        v-model="searchQuery"
        icon="i-lucide-search"
        size="sm"
        :placeholder="$t('watchlist.filters.searchPlaceholder')"
        class="w-full sm:w-64"
      />

      <USelectMenu
        v-model="visibleColumnKeys"
        :items="toggleableColumnItems"
        multiple
        value-key="value"
        :search-input="false"
        size="sm"
        class="hidden lg:flex lg:min-w-48 lg:max-w-md"
        :ui="{ base: 'cursor-pointer', content: 'min-w-56' }"
      >
        <!-- Trigger mirrors a chips multiselect: first chips + overflow count -->
        <div class="flex items-center flex-wrap gap-1 min-h-5">
          <template v-if="orderedVisibleColumnKeys.length > 0">
            <UBadge
              v-for="columnKey in visibleColumnChips"
              :key="columnKey"
              color="neutral"
              variant="subtle"
              size="sm"
              class="gap-1"
            >
              {{ $t(`watchlist.columns.${columnKey}`) }}
              <button
                class="cursor-pointer text-dimmed hover:text-highlighted"
                @pointerdown.stop
                @click.stop="hideColumn(columnKey)"
              >
                <UIcon
                  name="i-lucide-circle-x"
                  class="size-3"
                />
              </button>
            </UBadge>
            <UBadge
              v-if="hiddenColumnChipCount > 0"
              color="neutral"
              variant="subtle"
              size="sm"
            >
              +{{ hiddenColumnChipCount }}
            </UBadge>
          </template>
          <span
            v-else
            class="text-dimmed"
          >{{ $t('watchlist.filters.columns') }}</span>
        </div>

        <!-- Select-all row pinned above the options -->
        <template #content-top>
          <div class="p-1 border-b border-muted">
            <button
              class="w-full flex items-center gap-2 px-2 py-1.5 text-sm rounded-md hover:bg-accented text-muted hover:text-highlighted cursor-pointer"
              @click="toggleAllColumns"
            >
              <UIcon
                :name="selectAllIcon"
                class="size-4"
              />
              {{ $t('watchlist.filters.selectAll') }}
            </button>
          </div>
        </template>
      </USelectMenu>
    </div>

    <!-- No row matches the search -->
    <p
      v-if="filteredRows.length === 0"
      class="text-sm text-muted text-center py-10"
    >
      {{ $t('watchlist.filters.noResults') }}
    </p>

    <template v-else>
      <!-- Mobile: card list instead of a wide table -->
      <div class="lg:hidden space-y-3">
        <WatchlistMobileCard
          v-for="tableRow in filteredRows"
          :key="tableRow.ticker"
          :stock="tableRow.stock"
          :quote="tableRow.quote"
          :ttm="tableRow.ttm"
          :ttm-loading="isTtmCellLoading(tableRow)"
          :update-stock="updateStock"
          @remove="$emit('remove', $event)"
        />
      </div>

      <!-- Desktop: comparison table -->
      <UTable
        :data="filteredRows"
        :columns="columns"
        :column-pinning="{ left: ['market'] }"
        class="hidden lg:block"
      >
        <template #market-cell="{ row }">
          <NuxtLink
            :to="`/stocks/${row.original.ticker}`"
            class="flex items-center gap-3 min-w-0 cursor-pointer"
          >
            <StockLogo
              :symbol="row.original.ticker"
              :url="row.original.quote?.summary?.logoUrl ?? null"
              class="size-9! text-sm shrink-0"
            />
            <div class="min-w-0">
              <p class="text-sm font-semibold text-highlighted leading-tight whitespace-nowrap">
                {{ row.original.ticker }}
              </p>
              <p class="text-xs text-muted truncate leading-tight max-w-44 sm:max-w-60">
                {{ row.original.quote?.summary?.name ?? '—' }}
              </p>
            </div>
          </NuxtLink>
        </template>

        <template #price-cell="{ row }">
          <span class="inline-block px-3 py-1.5 rounded-full bg-default text-sm font-semibold text-highlighted tabular-nums whitespace-nowrap">
            {{ formatPrice(row.original.quote?.summary?.price ?? null, row.original.quote?.summary?.currency) }}
          </span>
        </template>

        <template #change-cell="{ row }">
          <div class="flex flex-col items-end leading-tight tabular-nums">
            <span
              class="text-sm font-medium"
              :class="changeTextClassFor(row.original.ticker)"
            >
              {{ formatChange(row.original.quote?.summary?.change ?? null) }}
            </span>
            <span
              class="text-xs"
              :class="changeTextClassFor(row.original.ticker)"
            >
              ({{ formatPct(row.original.quote?.summary?.changePct ?? null) }})
            </span>
          </div>
        </template>

        <!-- User-entered metadata — each cell edits itself and fires a PUT -->
        <template #buyTarget-cell="{ row }">
          <WatchlistEditableCell
            field="buyTarget"
            :stock="row.original.stock"
            :stock-id="row.original.quote?.summary?.id ?? null"
            :currency="row.original.quote?.summary?.currency"
            :price="row.original.quote?.summary?.price ?? null"
            :update-stock="updateStock"
          />
        </template>

        <template #sellTarget-cell="{ row }">
          <WatchlistEditableCell
            field="sellTarget"
            :stock="row.original.stock"
            :stock-id="row.original.quote?.summary?.id ?? null"
            :currency="row.original.quote?.summary?.currency"
            :price="row.original.quote?.summary?.price ?? null"
            :update-stock="updateStock"
          />
        </template>

        <template #reason-cell="{ row }">
          <WatchlistEditableCell
            field="reason"
            :stock="row.original.stock"
            :stock-id="row.original.quote?.summary?.id ?? null"
            :update-stock="updateStock"
          />
        </template>

        <template #note-cell="{ row }">
          <WatchlistEditableCell
            field="note"
            :stock="row.original.stock"
            :stock-id="row.original.quote?.summary?.id ?? null"
            :update-stock="updateStock"
          />
        </template>

        <!-- TTM metric cells share one dynamic template per visible config -->
        <template
          v-for="metricConfig in visibleTtmConfigs"
          :key="metricConfig.key"
          #[`${metricConfig.key}-cell`]="{ row }"
        >
          <USkeleton
            v-if="isTtmCellLoading(row.original)"
            class="h-4 w-10 ml-auto"
          />
          <span v-else>{{ formatTtmValue(metricConfig, row.original.ttm) }}</span>
        </template>

        <template #actions-cell="{ row }">
          <UPopover
            mode="click"
            :content="{ align: 'end' }"
          >
            <button
              class="p-1.5 rounded-md text-dimmed hover:text-highlighted hover:bg-accented transition-colors cursor-pointer"
              @click.stop
            >
              <UIcon
                name="i-lucide-more-vertical"
                class="size-4"
              />
            </button>
            <template #content>
              <div class="p-1 min-w-40">
                <button
                  class="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accented text-muted hover:text-highlighted cursor-pointer"
                  @click="$emit('remove', row.original.ticker)"
                >
                  <UIcon
                    name="i-lucide-x"
                    class="size-4"
                  />
                  {{ $t('watchlist.actions.remove') }}
                </button>
              </div>
            </template>
          </UPopover>
        </template>
      </UTable>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { TickerQuote } from '~/composables/useWatchlistQuotes'
import type {
  TtmMetrics,
  UpdateWatchlistStockRequest,
  WatchlistStock,
} from '~/types/api-models'
import { TTM_METRIC_CONFIGS } from '~/config/ttmMetrics'

interface WatchlistTableRow {
  ticker: string
  // User-entered metadata from the watchlist endpoint.
  stock: WatchlistStock
  // Price/change/logo plus summary.id — the Stock GUID needed for the PUT.
  quote: TickerQuote | null
  // Trailing-twelve-month metrics; null (or missing key) renders '--'.
  ttm: TtmMetrics | null
}

const props = defineProps<{
  stocks: WatchlistStock[]
  quotes: Record<string, TickerQuote>
  ttmByTicker: Record<string, TtmMetrics | null>
  ttmStatus: 'idle' | 'pending' | 'success' | 'error'
  updateStock: (
    stockId: string,
    request: UpdateWatchlistStockRequest,
  ) => Promise<WatchlistStock>
}>()

defineEmits<{
  remove: [ticker: string]
}>()

const { t } = useI18n()
const { formatPrice, formatChange, formatPct } = useFormatters()
const { formatTtmValue } = useTtmFormat()

const tableRows = computed<WatchlistTableRow[]>(() =>
  props.stocks.map(stock => ({
    ticker: stock.ticker,
    stock,
    quote: props.quotes[stock.ticker] ?? null,
    ttm: props.ttmByTicker[stock.ticker] ?? null,
  })),
)

// ── Search by ticker / company name ──────────────────────────────

const searchQuery = ref('')

const filteredRows = computed(() => {
  const normalizedQuery = searchQuery.value.trim().toLowerCase()
  if (normalizedQuery === '') return tableRows.value
  return tableRows.value.filter(tableRow => {
    const companyName = tableRow.quote?.summary?.name ?? ''
    return (
      tableRow.ticker.toLowerCase().includes(normalizedQuery)
      || companyName.toLowerCase().includes(normalizedQuery)
    )
  })
})

// ── Column visibility multiselect ────────────────────────────────
// One chips-style multiselect manages every data column; `market` and
// `actions` are always visible. Column order stays fixed regardless of
// the order the user toggles columns in.

const ALL_TOGGLEABLE_COLUMN_KEYS: string[] = [
  'price',
  'change',
  'buyTarget',
  'sellTarget',
  'reason',
  'note',
  ...TTM_METRIC_CONFIGS.map(metricConfig => metricConfig.key),
]

const visibleColumnKeys = ref<string[]>([...ALL_TOGGLEABLE_COLUMN_KEYS])

const toggleableColumnItems = computed(() =>
  ALL_TOGGLEABLE_COLUMN_KEYS.map(columnKey => ({
    label: t(`watchlist.columns.${columnKey}`),
    value: columnKey,
  })),
)

const visibleColumnKeySet = computed(() => new Set(visibleColumnKeys.value))

const orderedVisibleColumnKeys = computed(() =>
  ALL_TOGGLEABLE_COLUMN_KEYS.filter(columnKey => visibleColumnKeySet.value.has(columnKey)),
)

// Trigger shows a handful of chips; the rest collapses into a "+N" badge.
const MAX_VISIBLE_COLUMN_CHIPS = 3

const visibleColumnChips = computed(() =>
  orderedVisibleColumnKeys.value.slice(0, MAX_VISIBLE_COLUMN_CHIPS),
)

const hiddenColumnChipCount = computed(
  () => orderedVisibleColumnKeys.value.length - visibleColumnChips.value.length,
)

function hideColumn(columnKey: string) {
  visibleColumnKeys.value = visibleColumnKeys.value.filter(
    selectedKey => selectedKey !== columnKey,
  )
}

const allColumnsSelected = computed(
  () => visibleColumnKeys.value.length === ALL_TOGGLEABLE_COLUMN_KEYS.length,
)

const selectAllIcon = computed(() => {
  if (allColumnsSelected.value) return 'i-lucide-square-check'
  if (visibleColumnKeys.value.length > 0) return 'i-lucide-square-minus'
  return 'i-lucide-square'
})

function toggleAllColumns() {
  visibleColumnKeys.value = allColumnsSelected.value
    ? []
    : [...ALL_TOGGLEABLE_COLUMN_KEYS]
}

const visibleTtmConfigs = computed(() =>
  TTM_METRIC_CONFIGS.filter(metricConfig => visibleColumnKeySet.value.has(metricConfig.key)),
)

// ── Columns ──────────────────────────────────────────────────────

const RIGHT_ALIGNED_META = {
  class: { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' },
}

const columns = computed<TableColumn<WatchlistTableRow>[]>(() => {
  const tableColumns: TableColumn<WatchlistTableRow>[] = [
    {
      id: 'market',
      header: t('watchlist.columns.market'),
    },
  ]

  if (visibleColumnKeySet.value.has('price')) {
    tableColumns.push({
      id: 'price',
      header: t('watchlist.columns.price'),
      meta: RIGHT_ALIGNED_META,
    })
  }

  if (visibleColumnKeySet.value.has('change')) {
    tableColumns.push({
      id: 'change',
      header: t('watchlist.columns.change'),
      meta: RIGHT_ALIGNED_META,
    })
  }

  if (visibleColumnKeySet.value.has('buyTarget')) {
    tableColumns.push({
      id: 'buyTarget',
      header: t('watchlist.columns.buyTarget'),
      meta: RIGHT_ALIGNED_META,
    })
  }

  if (visibleColumnKeySet.value.has('sellTarget')) {
    tableColumns.push({
      id: 'sellTarget',
      header: t('watchlist.columns.sellTarget'),
      meta: RIGHT_ALIGNED_META,
    })
  }

  if (visibleColumnKeySet.value.has('reason')) {
    tableColumns.push({
      id: 'reason',
      header: t('watchlist.columns.reason'),
      meta: RIGHT_ALIGNED_META,
    })
  }

  if (visibleColumnKeySet.value.has('note')) {
    tableColumns.push({
      id: 'note',
      header: t('watchlist.columns.note'),
      meta: { class: { th: 'whitespace-nowrap', td: 'whitespace-nowrap' } },
    })
  }

  for (const metricConfig of visibleTtmConfigs.value) {
    tableColumns.push({
      id: metricConfig.key,
      header: t(`watchlist.columns.${metricConfig.key}`),
      meta: {
        class: {
          th: 'text-right whitespace-nowrap',
          td: 'text-right tabular-nums text-toned whitespace-nowrap',
        },
      },
    })
  }

  tableColumns.push({
    id: 'actions',
    header: '',
    meta: { class: { th: 'w-10', td: 'w-10 text-right' } },
  })

  return tableColumns
})

// TTM cells show a skeleton only while the batch is in flight and this
// ticker has not been resolved yet (a present null key means "no data").
function isTtmCellLoading(tableRow: WatchlistTableRow) {
  return props.ttmStatus === 'pending' && !(tableRow.ticker in props.ttmByTicker)
}

function changeTextClassFor(ticker: string) {
  const percentChange = props.quotes[ticker]?.summary?.changePct
  if (percentChange == null) return 'text-dimmed'
  return percentChange >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
}
</script>
