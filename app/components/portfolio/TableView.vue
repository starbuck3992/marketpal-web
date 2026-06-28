<template>
  <div class="space-y-3">
    <!-- Toolbar: ticker/name search only (the table is a fixed Price / Change
         1D view, so there are no columns to toggle). -->
    <div class="flex items-center gap-2">
      <UInput
        v-model="searchQuery"
        icon="i-lucide-search"
        size="sm"
        :placeholder="$t('portfolio.filters.searchPlaceholder')"
        class="w-full sm:w-64"
      />
    </div>

    <!-- No row matches the search -->
    <p
      v-if="filteredRows.length === 0"
      class="text-sm text-muted text-center py-10"
    >
      {{ $t('portfolio.filters.noResults') }}
    </p>

    <template v-else>
      <!-- Mobile: card list instead of a wide table -->
      <div class="lg:hidden space-y-3">
        <PortfolioMobileCard
          v-for="tableRow in filteredRows"
          :key="tableRow.ticker"
          :ticker="tableRow.ticker"
          :company-name="tableRow.companyName"
          :quote="tableRow.quote"
          @remove="$emit('remove', $event)"
        />
      </div>

      <!-- Desktop: Price / Change 1D table -->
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
                {{ row.original.companyName || (row.original.quote?.summary?.name ?? '—') }}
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
                  {{ $t('portfolio.actions.remove') }}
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
import type { TickerQuote } from '~/composables/useStockQuotes'
import type { PortfolioHolding } from '~/types/api-models'

interface PortfolioTableRow {
  ticker: string
  companyName: string
  // Price/change/logo plus the summary loaded by useStockQuotes.
  quote: TickerQuote | null
}

const props = defineProps<{
  holdings: PortfolioHolding[]
  quotes: Record<string, TickerQuote>
}>()

defineEmits<{
  remove: [ticker: string]
}>()

const { t } = useI18n()
const { formatPrice, formatChange, formatPct } = useFormatters()

const tableRows = computed<PortfolioTableRow[]>(() =>
  props.holdings.map(holding => ({
    ticker: holding.ticker,
    companyName: holding.companyName,
    quote: props.quotes[holding.ticker] ?? null,
  })),
)

// ── Search by ticker / company name ──────────────────────────────

const searchQuery = ref('')

const filteredRows = computed(() => {
  const normalizedQuery = searchQuery.value.trim().toLowerCase()
  if (normalizedQuery === '') return tableRows.value
  return tableRows.value.filter(tableRow => {
    const companyName = tableRow.companyName || (tableRow.quote?.summary?.name ?? '')
    return (
      tableRow.ticker.toLowerCase().includes(normalizedQuery)
      || companyName.toLowerCase().includes(normalizedQuery)
    )
  })
})

// ── Columns: fixed Stock / Price / Change 1D + row actions ────────

const RIGHT_ALIGNED_META = {
  class: { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' },
}

const columns = computed<TableColumn<PortfolioTableRow>[]>(() => [
  { id: 'market', header: t('portfolio.columns.market') },
  { id: 'price', header: t('portfolio.columns.price'), meta: RIGHT_ALIGNED_META },
  { id: 'change', header: t('portfolio.columns.change'), meta: RIGHT_ALIGNED_META },
  { id: 'actions', header: '', meta: { class: { th: 'w-10', td: 'w-10 text-right' } } },
])

function changeTextClassFor(ticker: string) {
  const percentChange = props.quotes[ticker]?.summary?.changePct
  if (percentChange == null) return 'text-dimmed'
  return percentChange >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
}
</script>
