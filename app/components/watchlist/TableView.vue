<template>
  <UTable
    :data="tableRows"
    :columns="columns"
    :column-pinning="{ left: ['market'] }"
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

    <template #price-cell="{ row }">
      <span class="inline-block px-3 py-1.5 rounded-full bg-default text-sm font-semibold text-highlighted tabular-nums whitespace-nowrap">
        {{ formatPrice(row.original.quote?.summary?.price ?? null, row.original.quote?.summary?.currency) }}
      </span>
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

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { TickerQuote } from '~/composables/useWatchlistQuotes'

interface WatchlistTableRow {
  ticker: string
  quote: TickerQuote | null
}

const props = defineProps<{
  tickers: string[]
  quotes: Record<string, TickerQuote>
}>()

defineEmits<{
  remove: [ticker: string]
}>()

const { t } = useI18n()
const { formatPrice, formatChange, formatPct } = useFormatters()

const tableRows = computed<WatchlistTableRow[]>(() =>
  props.tickers.map(ticker => ({
    ticker,
    quote: props.quotes[ticker] ?? null,
  })),
)

const columns = computed<TableColumn<WatchlistTableRow>[]>(() => [
  {
    id: 'market',
    header: t('watchlist.columns.market'),
  },
  {
    id: 'change',
    header: t('watchlist.columns.change'),
    meta: { class: { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' } },
  },
  {
    id: 'price',
    header: t('watchlist.columns.price'),
    meta: { class: { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' } },
  },
  {
    id: 'actions',
    header: '',
    meta: { class: { th: 'w-10', td: 'w-10 text-right' } },
  },
])

function changeTextClassFor(ticker: string) {
  const percentChange = props.quotes[ticker]?.summary?.changePct
  if (percentChange == null) return 'text-dimmed'
  return percentChange >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
}
</script>
