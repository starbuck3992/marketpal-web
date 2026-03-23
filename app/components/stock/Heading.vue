<template>
  <div class="animate-fade-in">
    <div class="flex items-center gap-3">
      <StockLogo
        :url="stock.logoUrl"
        :symbol="stock.ticker"
        class="size-10 sm:size-12 text-base"
      />
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
          {{ stock.name }}
        </h1>
        <span class="text-sm text-dimmed">{{ stock.ticker }} &middot; {{ stock.exchange }}</span>
      </div>
    </div>

    <div class="mt-4">
      <p class="text-4xl font-bold text-highlighted tracking-tight">
        {{ formatPrice(stock.price, stock.currency) }}
      </p>
      <div class="flex items-center gap-2 mt-1">
        <span
          :class="isPositive
            ? 'text-success-600 dark:text-success-400'
            : 'text-error-600 dark:text-error-400'
          "
          class="text-base font-medium"
        >
          {{ formatChange(stock.change) }} ({{ formatPct(stock.changePct) }})
        </span>
        <span class="text-sm text-dimmed">{{ $t('stockDetail.today') }}</span>
      </div>
    </div>

    <div class="flex flex-wrap gap-2 mt-3">
      <div class="flex items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs text-muted">
        <UIcon name="i-lucide-bar-chart-3" class="size-3.5 text-dimmed" />
        <span class="font-medium text-muted">{{ formatCompact(stock.marketCap, stock.currency) }}</span>
      </div>
      <div
        v-if="stock.sector"
        class="flex items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs text-muted"
      >
        <UIcon name="i-lucide-layers" class="size-3.5 text-dimmed" />
        {{ stock.sector }}
      </div>
      <div
        v-if="stock.country"
        class="flex items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs text-muted"
      >
        <UIcon :name="`circle-flags:${stock.country.toLowerCase()}`" class="size-3.5" />
        {{ stock.country }}
      </div>
      <div
        v-if="stock.industry"
        class="hidden sm:flex items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs text-muted"
      >
        <UIcon name="i-lucide-factory" class="size-3.5 text-dimmed" />
        {{ stock.industry }}
      </div>
      <div
        v-if="stock.ceo"
        class="hidden sm:flex items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs text-muted"
      >
        <UIcon name="i-lucide-user" class="size-3.5 text-dimmed" />
        {{ stock.ceo }}
      </div>
      <div
        v-if="stock.employees"
        class="hidden md:flex items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs text-muted"
      >
        <UIcon name="i-lucide-users" class="size-3.5 text-dimmed" />
        {{ formatInteger(stock.employees) }}
      </div>
      <div
        v-if="stock.website"
        class="hidden md:flex items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs"
      >
        <UIcon name="i-lucide-link" class="size-3.5 text-dimmed" />
        <a
          :href="stock.website"
          target="_blank"
          class="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 hover:underline"
        >
          {{ stock.website }}
        </a>
      </div>
      <div class="hidden sm:flex items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs text-muted">
        <UIcon name="i-lucide-landmark" class="size-3.5 text-dimmed" />
        {{ stock.exchangeFullName }}
      </div>
    </div>

    <div class="mt-4">
      <div class="flex items-center justify-end mb-2">
        <ViewToggle
          v-model="priceRange"
          :items="priceRangeItems"
        />
      </div>
      <div class="h-[200px] sm:h-[240px]">
        <div
          v-if="priceStatus === 'pending' || priceStatus === 'idle'"
          class="w-full h-full"
        >
          <USkeleton class="w-full h-full rounded" />
        </div>
        <DeferredChart
          v-else-if="priceSorted.length"
          :option="priceChartOption"
          height="100%"
        />
      </div>
    </div>

    <div
      v-if="stock.description"
      class="mt-4"
    >
      <p
        class="text-sm text-muted leading-relaxed"
        :class="{ 'line-clamp-2': !showFullDescription }"
      >
        {{ stock.descriptionCs || stock.description }}
      </p>
      <button
        class="text-xs text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 mt-1 cursor-pointer"
        @click="showFullDescription = !showFullDescription"
      >
        {{ showFullDescription ? $t('stockDetail.showLess') : $t('stockDetail.showMore') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { DateTime } from 'luxon'
import type { StockDetail } from '~/types/api-models'

const props = defineProps<{ stock: StockDetail }>()
const { formatPrice, formatChange, formatPct, formatCompact, formatInteger } = useFormatters()
const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const isPositive = computed(() => (props.stock.change ?? 0) >= 0)
const showFullDescription = ref(false)

const priceRange = ref('1M')
const priceRangeItems = [
  { label: '1M', value: '1M' },
  { label: '3M', value: '3M' },
  { label: '6M', value: '6M' },
  { label: '1Y', value: '1Y' },
  { label: '5Y', value: '5Y' },
  { label: 'All', value: 'All' },
]

const rangeOffsets: Record<string, () => DateTime> = {
  '1M': () => DateTime.now().minus({ months: 1 }),
  '3M': () => DateTime.now().minus({ months: 3 }),
  '6M': () => DateTime.now().minus({ months: 6 }),
  '1Y': () => DateTime.now().minus({ years: 1 }),
  '5Y': () => DateTime.now().minus({ years: 5 }),
}

const symbolRef = computed(() => props.stock.ticker)
const priceFrom = computed(() =>
  (rangeOffsets[priceRange.value]?.() ?? DateTime.fromISO('2000-01-01')).toISODate()!,
)
const priceTo = computed(() => DateTime.now().toISODate()!)

const { sorted: priceSorted, status: priceStatus } = useHistoricalPrice(symbolRef, priceFrom, priceTo)

const priceChartOption = computed<ECOption>(() => ({
  grid: { left: 50, right: 8, top: 8, bottom: 24 },
  xAxis: {
    type: 'category',
    data: priceSorted.value.map(p => p.date),
    axisLabel: {
      formatter: (v: string) => v.slice(5),
      fontSize: 10,
      color: axisColor.value,
    },
    axisLine: { show: false },
    axisTick: { show: false },
    boundaryGap: false,
  },
  yAxis: {
    type: 'value',
    scale: true,
    axisLabel: {
      formatter: (v: number) => formatPrice(v, props.stock.currency),
      fontSize: 10,
      color: axisColor.value,
    },
    splitLine: { lineStyle: { color: splitColor.value } },
  },
  tooltip: {
    trigger: 'axis',
    formatter: (params: unknown) => {
      const p = (Array.isArray(params) ? params[0] : params) as Record<string, unknown>
      return `<div style="font-size:12px"><b>${p.axisValue}</b><br/>Price: <b>${formatPrice(p.value as number, props.stock.currency)}</b></div>`
    },
  },
  series: [
    {
      type: 'line',
      data: priceSorted.value.map(p => p.price),
      smooth: true,
      symbol: 'none',
      lineStyle: { color: colors.primary, width: 2 },
      areaStyle: {
        color: {
          type: 'linear',
          x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: colors.primary + '66' },
            { offset: 1, color: colors.primary + '0D' },
          ],
        },
      },
    },
  ],
  animation: true,
  animationDuration: 400,
}))
</script>
