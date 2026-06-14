<template>
  <div class="p-4 sm:p-6 space-y-4">
    <!-- Header -->
    <div>
      <h1
        class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight"
      >
        {{ $t("compare.title") }}
      </h1>
      <p class="text-sm text-muted mt-1">
        {{ $t("compare.subtitle") }}
      </p>
    </div>

    <!-- Controls -->
    <div class="flex flex-col gap-3">
      <!-- Stock picker -->
      <div
        class="flex flex-wrap items-center gap-2 bg-elevated rounded-xl px-3 py-2 min-h-[44px]"
      >
        <div
          v-for="(sym, idx) in symbols"
          :key="sym"
          class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border"
          :style="{
            color: segmentColors[idx % segmentColors.length],
            borderColor: segmentColors[idx % segmentColors.length],
            backgroundColor: segmentColors[idx % segmentColors.length] + '15',
          }"
        >
          <span
            class="inline-block size-2 rounded-full"
            :style="{
              backgroundColor: segmentColors[idx % segmentColors.length],
            }"
          />
          {{ sym }}
          <button
            class="ml-0.5 cursor-pointer opacity-70 hover:opacity-100"
            @click="removeSymbol(sym)"
          >
            <UIcon
              name="i-lucide-x"
              class="size-3"
            />
          </button>
        </div>

        <UPopover
          v-model:open="stockPickerOpen"
          mode="click"
          :content="{ align: 'start' }"
        >
          <button
            class="flex items-center gap-1.5 text-xs text-muted hover:text-highlighted cursor-pointer px-1 py-1"
          >
            <UIcon
              name="i-lucide-plus"
              class="size-3.5"
            />
            {{
              symbols.length
                ? $t("compare.addTicker")
                : $t("compare.searchPlaceholder")
            }}
          </button>
          <template #content>
            <div class="p-2 w-[320px]">
              <UInput
                v-model="stockQuery"
                :placeholder="$t('compare.searchPlaceholder')"
                icon="i-lucide-search"
                size="sm"
                autofocus
              />
              <div class="mt-2 max-h-[280px] overflow-y-auto">
                <template v-if="stockSearchStatus === 'pending'">
                  <div class="py-4 flex justify-center">
                    <UIcon
                      name="i-lucide-loader-2"
                      class="size-4 text-primary-500 animate-spin"
                    />
                  </div>
                </template>
                <template v-else>
                  <p
                    v-if="!stockQuery && popularStocks.length"
                    class="text-[10px] text-dimmed uppercase tracking-wider px-2 py-1"
                  >
                    {{ $t('compare.popular') }}
                  </p>
                  <button
                    v-for="stock in displayedStocks"
                    :key="stock.id"
                    class="w-full flex items-center gap-3 px-2 py-2 rounded-md hover:bg-accented cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    :disabled="symbols.includes(stock.suffix) || (!symbols.includes(stock.suffix) && symbols.length >= MAX_STOCKS)"
                    @click="addSymbol(stock.suffix)"
                  >
                    <StockLogo
                      :symbol="stock.suffix"
                      :url="stock.logoUrl"
                      class="size-7! text-xs"
                    />
                    <div class="flex-1 min-w-0 text-left">
                      <p
                        class="text-xs font-semibold text-highlighted truncate"
                      >
                        {{ stock.suffix }}
                      </p>
                      <p class="text-[11px] text-muted truncate">
                        {{ stock.label }}
                      </p>
                    </div>
                    <UIcon
                      v-if="symbols.includes(stock.suffix)"
                      name="i-lucide-check"
                      class="size-4 text-primary-500 shrink-0"
                    />
                  </button>
                  <p
                    v-if="
                      stockQuery
                        && (!stockSearchResults
                          || stockSearchResults.length === 0)
                    "
                    class="py-4 text-center text-xs text-muted"
                  >
                    {{ $t('compare.noResults') }}
                  </p>
                </template>
              </div>
              <p
                v-if="symbols.length >= MAX_STOCKS"
                class="text-[10px] text-error-600 dark:text-error-400 px-2 py-2 border-t border-muted mt-1"
              >
                {{ $t('compare.stocksLimit', { max: MAX_STOCKS }) }}
              </p>
            </div>
          </template>
        </UPopover>
      </div>

      <!-- Second row: metric picker + toggles -->
      <ScrollPills>
        <!-- Metric picker -->
        <UPopover
          v-model:open="metricPickerOpen"
          mode="click"
          :content="{ align: 'start' }"
        >
          <button
            class="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-lg bg-elevated text-highlighted hover:bg-accented cursor-pointer shrink-0"
          >
            <UIcon
              name="i-lucide-sliders-horizontal"
              class="size-3.5"
            />
            {{ $t("compare.metrics") }}
            <span
              class="px-1.5 py-0.5 rounded text-[10px] font-bold"
              :class="
                selectedMetrics.length >= MAX_METRICS
                  ? 'bg-error-500 text-white'
                  : 'bg-primary-500/20 text-primary-600 dark:text-primary-400'
              "
            >
              {{ selectedMetrics.length }}/{{ MAX_METRICS }}
            </span>
          </button>
          <template #content>
            <div class="p-2 min-w-[280px] max-h-[400px] overflow-y-auto">
              <div
                v-for="group in COMPARE_GROUPS"
                :key="group.key"
              >
                <p
                  class="text-[10px] text-dimmed uppercase tracking-wider px-3 py-2 font-semibold"
                >
                  {{ $t(group.label) }}
                </p>
                <button
                  v-for="metric in metricsInGroup(group.key)"
                  :key="metric.key"
                  class="w-full flex items-center gap-2.5 px-3 py-2 rounded-md hover:bg-accented cursor-pointer text-left disabled:opacity-40 disabled:cursor-not-allowed"
                  :disabled="
                    !selectedMetrics.includes(metric.key)
                      && selectedMetrics.length >= MAX_METRICS
                  "
                  @click="toggleMetric(metric.key)"
                >
                  <div
                    class="flex items-center justify-center size-4 rounded border text-[10px] font-bold shrink-0"
                    :class="
                      selectedMetrics.includes(metric.key)
                        ? 'bg-primary-500 border-primary-500 text-white'
                        : 'border-muted'
                    "
                  >
                    <UIcon
                      v-if="selectedMetrics.includes(metric.key)"
                      name="i-lucide-check"
                      class="size-3"
                    />
                  </div>
                  <span
                    class="flex-1 text-xs"
                    :class="
                      selectedMetrics.includes(metric.key)
                        ? 'text-highlighted'
                        : 'text-muted'
                    "
                  >
                    {{ metric.label }}
                  </span>
                  <span class="text-[10px] text-dimmed">
                    {{ unitShortLabel(metric.unit) }}
                  </span>
                </button>
              </div>
              <p
                v-if="selectedMetrics.length >= MAX_METRICS"
                class="text-[10px] text-error-600 dark:text-error-400 px-3 py-2 border-t border-muted mt-1"
              >
                {{ $t("compare.metricsLimit", { max: MAX_METRICS }) }}
              </p>
            </div>
          </template>
        </UPopover>

        <!-- Mode toggle -->
        <ViewToggle
          v-model="mode"
          :items="modeItems"
        />

        <!-- Period toggle -->
        <ViewToggle
          v-model="period"
          :items="periodItems"
        />

        <!-- Estimates toggle -->
        <div
          class="flex items-center gap-1 bg-elevated rounded-md p-0.5 shrink-0"
          :class="mode === 'indexed' ? 'opacity-40' : ''"
        >
          <button
            v-for="item in estimateItems"
            :key="item.value"
            class="text-[11px] font-medium px-2 py-1 rounded flex items-center gap-1 whitespace-nowrap shrink-0"
            :class="[
              mode === 'indexed' ? 'cursor-not-allowed' : 'cursor-pointer',
              (showEstimates ? 'on' : 'off') === item.value
                ? 'bg-elevated text-highlighted shadow-sm'
                : 'text-muted',
            ]"
            :disabled="mode === 'indexed'"
            @click="showEstimates = item.value === 'on'"
          >
            <UIcon
              v-if="item.icon"
              :name="item.icon"
              class="size-3.5"
            />
            {{ item.label }}
          </button>
        </div>
      </ScrollPills>
    </div>

    <!-- Currency mismatch warning -->
    <div
      v-if="isMixedCurrency"
      class="flex items-start gap-2.5 rounded-lg px-3.5 py-2.5
        bg-warning-500/10 border border-warning-500/20"
    >
      <UIcon
        name="i-lucide-triangle-alert"
        class="size-4 text-warning-500 shrink-0 mt-0.5"
      />
      <p class="text-xs text-warning-600 dark:text-warning-400">
        {{ $t('compare.currencyWarning', { currencies: uniqueCurrencies.join(', ') }) }}
      </p>
    </div>

    <!-- Chart -->
    <div class="bg-elevated rounded-xl p-3 sm:p-4">
      <template v-if="loading && !hasData">
        <div class="flex items-center justify-center py-20">
          <UIcon
            name="i-lucide-loader-2"
            class="size-5 animate-spin text-dimmed"
          />
        </div>
      </template>
      <template v-else-if="hasData">
        <DeferredChart
          :option="chartOption"
          height="480px"
        />
      </template>
      <EmptyState
        v-else
        :icon="
          !symbols.length ? 'i-lucide-search' : 'i-lucide-sliders-horizontal'
        "
        :title="
          !symbols.length
            ? $t('compare.empty.noStocks')
            : $t('compare.empty.noMetrics')
        "
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { refDebounced } from '@vueuse/core'
import type { StockSearchResult } from '~/types/api-models'
import {
  COMPARE_METRICS,
  COMPARE_GROUPS,
  MAX_METRICS,
  MAX_STOCKS,
  type CompareGroup,
  type CompareUnit,
} from '~/config/compareMetrics'

definePageMeta({ layout: 'default' })

const { t } = useI18n()
const { $api } = useNuxtApp()
const { segmentColors } = useChartTheme()
const popularStocks = usePopularStocks()

// --- URL state persistence ---
const route = useRoute()
const router = useRouter()

function readUrlState() {
  const s = route.query.s as string | undefined
  const m = route.query.m as string | undefined
  const mode = route.query.mode as string | undefined
  const period = route.query.period as string | undefined
  const est = route.query.est as string | undefined
  return {
    symbols: s
      ? [...new Set(
          s.split(',')
            .filter(Boolean)
            .map(t => t.replace(/[^A-Za-z0-9.-]/g, '').toUpperCase())
            .filter(Boolean),
        )]
      : null,
    metrics: m ? m.split(',').filter(Boolean) : null,
    mode: (mode === 'indexed' || mode === 'absolute' ? mode : null) as
      | 'indexed'
      | 'absolute'
      | null,
    period: (period === 'FY' || period === 'quarter' ? period : null) as
      | 'FY'
      | 'quarter'
      | null,
    showEstimates: est === '1',
  }
}

const initial = readUrlState()

// --- State ---
const symbols = ref<string[]>(initial.symbols ?? ['AAPL', 'MSFT'])
const selectedMetrics = ref<string[]>(
  initial.metrics
    ?.filter(k => COMPARE_METRICS.some(m => m.key === k))
    .slice(0, MAX_METRICS) ?? ['revenue', 'opMargin'],
)
const mode = ref<'absolute' | 'indexed'>(initial.mode ?? 'absolute')
const period = ref<'FY' | 'quarter'>(initial.period ?? 'FY')
const showEstimates = ref(initial.showEstimates)

// Sync state → URL
watch(
  [symbols, selectedMetrics, mode, period, showEstimates],
  () => {
    router.replace({
      query: {
        s: symbols.value.join(',') || undefined,
        m: selectedMetrics.value.join(',') || undefined,
        mode: mode.value,
        period: period.value,
        est: showEstimates.value ? '1' : undefined,
      },
    })
  },
  { deep: true },
)

// --- Stock search ---
const stockPickerOpen = ref(false)
const stockQuery = ref('')
const stockQueryDebounced = refDebounced(stockQuery, 300)
const stockSearchResults = ref<StockSearchResult[] | null>(null)
const stockSearchStatus = ref<'idle' | 'pending' | 'success'>('idle')

watch(stockQueryDebounced, async q => {
  const trimmed = q.trim()
  if (!trimmed) {
    stockSearchResults.value = null
    stockSearchStatus.value = 'idle'
    return
  }
  stockSearchStatus.value = 'pending'
  try {
    stockSearchResults.value = await $api<StockSearchResult[]>(
      '/stocks/search',
      {
        params: { query: trimmed, limit: 10 },
      },
    )
    stockSearchStatus.value = 'success'
  } catch {
    stockSearchResults.value = []
    stockSearchStatus.value = 'success'
  }
})

const displayedStocks = computed(() => {
  if (stockQuery.value) {
    return (stockSearchResults.value ?? []).map(s => ({
      id: s.id ?? s.ticker,
      suffix: s.ticker,
      label: s.name,
      logoUrl: s.logoUrl,
    }))
  }
  return popularStocks
})

function addSymbol(sym: string) {
  if (symbols.value.includes(sym)) return
  if (symbols.value.length >= MAX_STOCKS) return
  symbols.value = [...symbols.value, sym]
  stockQuery.value = ''
  stockPickerOpen.value = false
}

function removeSymbol(sym: string) {
  symbols.value = symbols.value.filter(s => s !== sym)
}

watch(stockPickerOpen, open => {
  if (open) {
    stockQuery.value = ''
    stockSearchResults.value = null
    stockSearchStatus.value = 'idle'
  }
})

// --- Metric picker ---
const metricPickerOpen = ref(false)

function metricsInGroup(group: CompareGroup) {
  return COMPARE_METRICS.filter(m => m.group === group)
}

function toggleMetric(key: string) {
  if (selectedMetrics.value.includes(key)) {
    selectedMetrics.value = selectedMetrics.value.filter(k => k !== key)
  } else if (selectedMetrics.value.length < MAX_METRICS) {
    selectedMetrics.value = [...selectedMetrics.value, key]
  }
}

function unitShortLabel(unit: CompareUnit): string {
  const currencies = uniqueCurrencies.value
  const currLabel = currencies.length === 1 ? currencies[0]! : 'CCY'
  switch (unit) {
    case 'usd':
      return currLabel
    case 'usd_ps':
      return `${currLabel}/sh`
    case 'percent':
      return '%'
    case 'ratio':
      return 'x'
  }
}

// --- Toggles ---
const modeItems = [
  { label: t('compare.mode.absolute'), value: 'absolute' },
  { label: t('compare.mode.indexed'), value: 'indexed' },
]

const periodItems = [
  { label: 'FY', value: 'FY' },
  { label: t('compare.quarter'), value: 'quarter' },
]

const estimateItems = [
  { label: t('compare.estimates'), value: 'on', icon: 'i-lucide-trending-up' },
  { label: 'Off', value: 'off' },
]

// --- Data ---
const {
  loading,
  chartOption,
  hasData,
  isMixedCurrency,
  uniqueCurrencies,
} = useCompareData(
  symbols,
  selectedMetrics,
  period,
  mode,
  showEstimates,
)

// --- SEO ---
useSeoMeta({
  title: () => t('compare.title'),
  description: () => t('compare.subtitle'),
})
</script>
