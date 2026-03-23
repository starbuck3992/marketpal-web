<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <div v-else-if="data?.length" class="space-y-4 pt-4">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <div class="flex items-center gap-2">
        <span
          class="inline-flex items-center gap-1.5 rounded-full bg-success-50 dark:bg-success-900/20 px-2.5 py-1 text-xs font-medium text-success-600 dark:text-success-400">
          <UIcon name="i-lucide-arrow-up" class="size-3" />
          {{ buyLabel }}
        </span>
        <span
          class="inline-flex items-center gap-1.5 rounded-full bg-error-50 dark:bg-error-900/20 px-2.5 py-1 text-xs font-medium text-error-600 dark:text-error-400">
          <UIcon name="i-lucide-arrow-down" class="size-3" />
          {{ sellLabel }}
        </span>
        <span
          v-for="tt in txTypeSummary"
          :key="tt.type"
          class="inline-flex items-center gap-1 rounded-full bg-accented px-2.5 py-1 text-xs font-medium text-muted"
        >
          <UIcon
            :name="tt.icon"
            class="size-3"
          />
          {{ tt.count }} {{ tt.label }}
        </span>
      </div>
      <ViewToggle v-model="viewMode" class="self-end sm:self-auto shrink-0" />
    </div>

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
            <span class="text-muted whitespace-nowrap">{{
              formatDate(row.original.transactionDate) }}</span>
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

          <template #price-cell="{ row }">
            <span class="tabular-nums text-toned">
              {{ formatPrice(row.original.price, props.currency) }}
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
  </div>
  <EmptyState v-else icon="i-lucide-user-check" />
</template>

<script setup lang="ts">
import { h } from 'vue'
import { DateTime } from 'luxon'
import type { InsiderTrade } from '~/types/api-models'
import type { SortingState, Column } from '@tanstack/vue-table'
import SortableHeader from '~/components/SortableHeader.vue'

const props = defineProps<{ symbol: string, currency: string }>()

const { t } = useI18n()
const { formatPrice, formatCompact, formatInteger, formatDate, czPlural }
  = useFormatters()
const { colors, axisLabel: axisColor, splitLine: splitColor, tooltipMuted } = useChartTheme()

function isBuy(tr: InsiderTrade) {
  return tr.acquisitionOrDisposition === 'A'
}

interface TxTypeConfig {
  label: string
  icon: string
}

const txTypeMap: Record<string, TxTypeConfig> = {
  'P-Purchase': { label: t('stockDetail.insiders.txPurchase'), icon: 'i-lucide-shopping-cart' },
  'S-Sale': { label: t('stockDetail.insiders.txSale'), icon: 'i-lucide-banknote' },
  'A-Award': { label: t('stockDetail.insiders.txAward'), icon: 'i-lucide-award' },
  'G-Gift': { label: t('stockDetail.insiders.txGift'), icon: 'i-lucide-gift' },
  'M-Exempt': { label: t('stockDetail.insiders.txExercise'), icon: 'i-lucide-zap' },
  'F-Tax': { label: t('stockDetail.insiders.txTax'), icon: 'i-lucide-receipt' },
  'C-Conversion': { label: t('stockDetail.insiders.txConversion'), icon: 'i-lucide-repeat' },
  'X-Exercise': { label: t('stockDetail.insiders.txExercise'), icon: 'i-lucide-zap' },
  'W-Will': { label: t('stockDetail.insiders.txWill'), icon: 'i-lucide-scroll-text' },
}

function getTxType(raw: string): TxTypeConfig {
  return txTypeMap[raw] ?? { label: raw || t('stockDetail.insiders.txOther'), icon: 'i-lucide-circle-dot' }
}

const viewMode = ref<'chart' | 'table'>('chart')
const sorting = ref<SortingState>([{ id: 'date', desc: true }])

const { data, error, status, refresh } = useLazyAPI<InsiderTrade[]>(
  () => `/stocks/${props.symbol}/insider-trading?page=0&limit=10`,
  { server: false },
)

const tradeDates = computed(() =>
  (data.value ?? []).map(tr => DateTime.fromISO(tr.transactionDate)),
)

const tradeFrom = computed(() => {
  const dates = tradeDates.value
  if (!dates.length) return ''
  return DateTime.min(dates[0]!, ...dates.slice(1)).minus({ days: 30 }).toISODate()!
})

const tradeTo = computed(() => {
  const dates = tradeDates.value
  if (!dates.length) return ''
  return DateTime.max(dates[0]!, ...dates.slice(1)).plus({ days: 30 }).toISODate()!
})

const symbolRef = computed(() => props.symbol)
const { sorted: historicalPrices, status: priceStatus }
  = useHistoricalPrice(symbolRef, tradeFrom, tradeTo)

function toDateKey(raw: string): string {
  return DateTime.fromISO(raw).toISODate()!
}

const priceData = computed(() =>
  historicalPrices.value.map(p => ({ date: toDateKey(p.date), price: p.price })),
)

const priceMap = computed(() => new Map(priceData.value.map(p => [p.date, p.price])))

function findNearestPrice(dateStr: string): number | null {
  const prices = priceData.value
  if (!prices.length) return null
  const target = DateTime.fromISO(dateStr)
  let lo = 0
  let hi = prices.length - 1
  while (lo < hi) {
    const mid = (lo + hi) >> 1
    if (DateTime.fromISO(prices[mid]!.date) < target) lo = mid + 1
    else hi = mid
  }
  const candidates = [prices[lo], prices[lo - 1]].filter(Boolean) as typeof prices
  let best = candidates[0]!
  for (const c of candidates) {
    const diffC = Math.abs(DateTime.fromISO(c.date).diff(target, 'days').days)
    const diffBest = Math.abs(DateTime.fromISO(best.date).diff(target, 'days').days)
    if (diffC < diffBest) best = c
  }
  return best.price
}

function resolveClose(tradeDate: string): number | null {
  const key = toDateKey(tradeDate)
  return priceMap.value.get(key) ?? findNearestPrice(key)
}

function buildScatter(type: 'A' | 'D') {
  return computed(() => {
    if (!data.value?.length || !priceData.value.length) return []

    const grouped = new Map<string, InsiderTrade[]>()
    for (const tr of data.value) {
      if (tr.acquisitionOrDisposition !== type) continue
      const date = toDateKey(tr.transactionDate)
      const arr = grouped.get(date)
      if (arr) arr.push(tr)
      else grouped.set(date, [tr])
    }

    const points: { value: [string, number], trades: InsiderTrade[], symbolSize: number }[] = []
    for (const [date, trades] of grouped) {
      const close = resolveClose(date)
      if (close == null) continue
      points.push({
        value: [date, close],
        trades,
        symbolSize: Math.min(10 + (trades.length - 1) * 4, 24),
      })
    }
    return points
  })
}

const buyScatter = buildScatter('A')
const sellScatter = buildScatter('D')

const chartOption = computed((): ECOption => ({
  grid: { left: 60, right: 16, top: 16, bottom: 32 },
  xAxis: {
    type: 'time',
    axisLabel: {
      fontSize: 11,
      color: axisColor.value,
    },
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: { show: false },
  },
  yAxis: {
    type: 'value',
    scale: true,
    axisLabel: {
      formatter: (v: number) => formatPrice(v, props.currency),
      fontSize: 11,
      color: axisColor.value,
    },
    splitLine: { lineStyle: { color: splitColor.value } },
  },
  tooltip: {
    trigger: 'item',
    formatter: (params: unknown) => {
      const p = (Array.isArray(params) ? params[0] : params) as Record<string, unknown>
      if (!p) return ''
      const pData = p.data as Record<string, unknown> | undefined
      if (!pData?.trades) {
        const pValue = p.value as [string, number] | undefined
        return `<div style="font-size:12px"><b>${toDateKey(String(pValue?.[0] ?? ''))}</b><br/>${t('stockDetail.insiders.price')}: <b>${formatPrice(pValue?.[1] as number, props.currency)}</b></div>`
      }
      const trades = pData.trades as InsiderTrade[]
      const isBuy = trades[0]!.acquisitionOrDisposition === 'A'
      const typeColor = isBuy ? '#4aa872' : '#d47070'
      const typeLabel = isBuy ? t('stockDetail.insiders.buy') : t('stockDetail.insiders.sell')
      const date = formatDate(trades[0]!.transactionDate)
      const rows = trades.map(tr =>
        `<div style="margin-top:4px"><b>${tr.reportingName}</b><br/>${t('stockDetail.insiders.shares')}: <b>${formatInteger(tr.securitiesTransacted)}</b> &middot; ${t('stockDetail.insiders.price')}: <b>${formatPrice(tr.price, props.currency)}</b></div>`,
      ).join('')
      return `
        <div style="font-size:12px;max-width:280px">
          <span style="color:${tooltipMuted.value}">${date}</span> &middot; <span style="color:${typeColor};font-weight:600">${typeLabel}</span>${trades.length > 1 ? ` (${trades.length}x)` : ''}
          ${rows}
        </div>
      `
    },
  },
  series: [
    {
      name: t('stockDetail.insiders.price'),
      type: 'line',
      data: priceData.value.map(p => [p.date, p.price]),
      smooth: true,
      symbol: 'none',
      lineStyle: { color: colors.primary, width: 2 },
      itemStyle: { color: colors.primary },
    },
    {
      name: t('stockDetail.insiders.buy'),
      type: 'scatter',
      data: buyScatter.value,
      symbolSize: ((_val: unknown, params: Record<string, unknown>) => (params.data as { symbolSize: number }).symbolSize) as unknown as number,
      itemStyle: { color: '#7ECBA1', borderColor: '#4aa872', borderWidth: 1.5 },
      z: 10,
    },
    {
      name: t('stockDetail.insiders.sell'),
      type: 'scatter',
      data: sellScatter.value,
      symbolSize: ((_val: unknown, params: Record<string, unknown>) => (params.data as { symbolSize: number }).symbolSize) as unknown as number,
      itemStyle: { color: '#F2A8A8', borderColor: '#d47070', borderWidth: 1.5 },
      z: 10,
    },
  ],
  animation: true,
  animationDuration: 600,
}))

const buyCount = computed(
  () =>
    data.value?.filter(tr => tr.acquisitionOrDisposition === 'A').length ?? 0,
)
const sellCount = computed(
  () =>
    data.value?.filter(tr => tr.acquisitionOrDisposition === 'D').length ?? 0,
)

const buyLabel = computed(
  () =>
    `${buyCount.value} ${czPlural(buyCount.value, t('stockDetail.insiders.buySingular'), t('stockDetail.insiders.buyFew'), t('stockDetail.insiders.buyMany'))}`,
)
const sellLabel = computed(
  () =>
    `${sellCount.value} ${czPlural(sellCount.value, t('stockDetail.insiders.sellSingular'), t('stockDetail.insiders.sellFew'), t('stockDetail.insiders.sellMany'))}`,
)

const txTypeSummary = computed(() => {
  const counts: Record<string, number> = {}
  for (const tr of data.value ?? []) {
    const type = tr.transactionType
    if (type && type !== 'P-Purchase' && type !== 'S-Sale')
      counts[type] = (counts[type] ?? 0) + 1
  }
  return Object.entries(counts)
    .map(([type, count]) => ({ type, count, ...getTxType(type) }))
    .sort((a, b) => b.count - a.count)
})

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
