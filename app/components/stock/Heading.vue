<template>
  <div class="animate-fade-in">
    <div class="flex items-center gap-3">
      <StockLogo
        :url="stock.logoUrl"
        :symbol="stock.ticker"
        class="size-10 sm:size-12 text-base"
      />
      <div class="min-w-0 flex-1">
        <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
          {{ stock.name }}
        </h1>
        <span class="text-sm text-dimmed">{{ stock.ticker }} &middot; {{ stock.exchange }}</span>
      </div>
      <UButton
        icon="i-lucide-bell-plus"
        color="neutral"
        variant="ghost"
        class="cursor-pointer"
        :title="$t('alerts.create.title')"
        @click="alertModalOpen = true"
      />
      <StockWatchlistPicker :ticker="stock.ticker" />
    </div>

    <AlertsCreateModal
      v-model:open="alertModalOpen"
      :prefill-ticker="stock.ticker"
      :prefill-logo-url="stock.logoUrl"
      @created="onAlertCreated"
    />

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
      <component
        :is="badge.href ? 'a' : 'div'"
        v-for="badge in badges"
        :key="badge.icon"
        :href="badge.href || undefined"
        :target="badge.href ? '_blank' : undefined"
        :class="[
          'items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs',
          badge.href ? '' : 'text-muted',
          badge.breakpoint === 'sm' ? 'hidden sm:flex' : badge.breakpoint === 'md' ? 'hidden md:flex' : 'flex',
        ]"
      >
        <UIcon
          :name="badge.icon"
          :class="['size-3.5', badge.flag ? '' : 'text-dimmed']"
        />
        <template v-if="badge.href">
          <span class="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 hover:underline">
            {{ badge.label }}
          </span>
        </template>
        <span
          v-else
          :class="{ 'font-medium text-muted': badge.bold }"
        >{{ badge.label }}</span>
      </component>
    </div>

    <div class="mt-4">
      <div class="flex items-center justify-end gap-3 mb-2">
        <span
          v-if="periodChange != null && priceStatus === 'success'"
          class="text-xs font-medium tabular-nums"
          :class="periodChange >= 0
            ? 'text-success-600 dark:text-success-400'
            : 'text-error-600 dark:text-error-400'"
        >
          {{ formatPct(periodChange) }}
        </span>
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
import type { CreateAlertResponse, StockDetail } from '~/types/api-models'

const props = defineProps<{ stock: StockDetail }>()
const { t } = useI18n()
const toast = useToast()
const { formatPrice, formatChange, formatPct, formatCompact, formatInteger } = useFormatters()
const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const isPositive = computed(() => (props.stock.change ?? 0) >= 0)
const showFullDescription = ref(false)
const alertModalOpen = ref(false)

// The modal itself toasts the created-disabled warning (at the enabled-alert
// limit) — only add the success toast for a normally-enabled create.
function onAlertCreated(result: CreateAlertResponse) {
  if (result.createdDisabled) return
  toast.add({ title: t('alerts.create.success'), color: 'success' })
}

interface Badge {
  icon: string
  label: string
  href?: string
  flag?: boolean
  bold?: boolean
  breakpoint?: 'sm' | 'md'
}

const badges = computed<Badge[]>(() => {
  const s = props.stock
  const items: Badge[] = []

  items.push({
    icon: 'i-lucide-bar-chart-3',
    label: formatCompact(s.marketCap, s.currency),
    bold: true,
  })
  if (s.sector) {
    items.push({ icon: 'i-lucide-layers', label: s.sector })
  }
  if (s.country) {
    items.push({ icon: `circle-flags:${s.country.toLowerCase()}`, label: s.country, flag: true })
  }
  if (s.industry) {
    items.push({ icon: 'i-lucide-factory', label: s.industry, breakpoint: 'sm' })
  }
  if (s.ceo) {
    items.push({ icon: 'i-lucide-user', label: s.ceo, breakpoint: 'sm' })
  }
  if (s.employees) {
    items.push({ icon: 'i-lucide-users', label: formatInteger(s.employees), breakpoint: 'md' })
  }
  if (s.website) {
    items.push({ icon: 'i-lucide-link', label: s.website, href: s.website, breakpoint: 'md' })
  }
  if (s.exchangeFullName) {
    items.push({ icon: 'i-lucide-landmark', label: s.exchangeFullName, breakpoint: 'sm' })
  }

  return items
})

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

const periodChange = computed(() => {
  const pts = priceSorted.value
  if (pts.length < 2) return null
  const first = pts[0]!.price
  if (!first) return null
  const last = pts[pts.length - 1]!.price
  return ((last - first) / first) * 100
})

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
