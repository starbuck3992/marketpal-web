<template>
  <div class="rounded-xl bg-elevated overflow-hidden">
    <UTable
      :data="tableRows"
      :columns="columns"
      :ui="{
        thead: 'text-xs uppercase tracking-wider text-dimmed',
        th: 'font-medium',
        tr: 'group',
        td: 'py-3',
      }"
    >
      <template #market-cell="{ row }">
        <NuxtLink
          :to="`/stocks/${row.original.ticker}`"
          class="flex items-center gap-3 min-w-0 cursor-pointer"
        >
          <StockLogo
            :symbol="row.original.ticker"
            :url="row.original.quote?.detail?.logoUrl ?? null"
            class="size-9! text-sm shrink-0"
          />
          <div class="min-w-0">
            <p class="text-sm font-semibold text-highlighted leading-tight">
              {{ row.original.ticker }}
            </p>
            <p class="text-xs text-muted truncate leading-tight max-w-[180px] sm:max-w-[240px]">
              {{ row.original.quote?.detail?.name ?? '—' }}
            </p>
          </div>
        </NuxtLink>
      </template>

      <template #change-cell="{ row }">
        <div class="text-right tabular-nums">
          <div
            class="text-sm font-medium"
            :class="changeTextClassFor(row.original.ticker)"
          >
            {{ formatChange(row.original.quote?.detail?.change ?? null) }}
          </div>
          <div
            class="text-xs"
            :class="changeTextClassFor(row.original.ticker)"
          >
            ({{ formatPct(row.original.quote?.detail?.changePct ?? null) }})
          </div>
        </div>
      </template>

      <template #chart-cell="{ row }">
        <div class="w-24 h-8 mx-auto">
          <USkeleton
            v-if="!row.original.quote || row.original.quote.history.length === 0"
            class="w-full h-full"
          />
          <Sparkline
            v-else
            :values="sortedPriceValuesFor(row.original.ticker)"
            :positive="isPriceChangePositiveFor(row.original.ticker)"
          />
        </div>
      </template>

      <template #price-cell="{ row }">
        <div class="text-right">
          <span class="inline-block px-3 py-1.5 rounded-full bg-default text-sm font-semibold text-highlighted tabular-nums">
            {{ formatPrice(row.original.quote?.detail?.price ?? null, row.original.quote?.detail?.currency) }}
          </span>
        </div>
      </template>

      <template #actions-cell="{ row }">
        <div class="text-right">
          <UPopover
            mode="click"
            :content="{ align: 'end' }"
          >
            <button
              class="p-1.5 rounded-md text-dimmed hover:text-highlighted hover:bg-accented opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              @click.stop
            >
              <UIcon
                name="i-lucide-more-vertical"
                class="size-4"
              />
            </button>
            <template #content>
              <div class="p-1 min-w-[160px]">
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
        </div>
      </template>
    </UTable>
  </div>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import Sparkline from '~/components/watchlist/Sparkline.vue'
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
    meta: { class: { th: 'text-right', td: 'text-right' } },
  },
  {
    id: 'chart',
    header: t('watchlist.columns.chart'),
    meta: { class: { th: 'text-center hidden md:table-cell', td: 'hidden md:table-cell' } },
  },
  {
    id: 'price',
    header: t('watchlist.columns.price'),
    meta: { class: { th: 'text-right', td: 'text-right' } },
  },
  {
    id: 'actions',
    header: '',
    meta: { class: { th: 'w-10', td: 'w-10' } },
  },
])

function sortedPriceValuesFor(ticker: string) {
  const history = props.quotes[ticker]?.history ?? []
  return [...history]
    .sort((earlierPoint, laterPoint) => earlierPoint.date.localeCompare(laterPoint.date))
    .map(pricePoint => pricePoint.price)
}

function isPriceChangePositiveFor(ticker: string) {
  return (props.quotes[ticker]?.detail?.changePct ?? 0) >= 0
}

function changeTextClassFor(ticker: string) {
  const percentChange = props.quotes[ticker]?.detail?.changePct
  if (percentChange == null) return 'text-dimmed'
  return percentChange >= 0 ? 'text-success-500' : 'text-error-500'
}
</script>
