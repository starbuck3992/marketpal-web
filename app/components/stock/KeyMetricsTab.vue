<template>
  <TabSkeleton v-if="!hasLoaded && (status === 'idle' || status === 'pending')" />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <div
    v-else
    class="space-y-4 pt-4"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <ScrollPills>
        <ViewToggle v-model="period" :items="periodItems" />
        <template v-if="viewMode === 'chart'">
          <ViewToggle
            v-model="activeCategory"
            :items="categoryItems"
          />
          <ViewToggle
            v-model="range"
            :items="rangeItems"
          />
        </template>
      </ScrollPills>
      <ViewToggle v-model="viewMode" class="self-end sm:self-auto shrink-0" />
    </div>

    <div v-if="status === 'pending'" class="flex items-center justify-center py-16">
      <UIcon name="i-lucide-loader-2" class="size-5 animate-spin text-dimmed" />
    </div>
    <template v-else-if="data?.length">
      <template v-if="viewMode === 'chart'">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            v-for="m in filteredMetrics"
            :key="m.key"
            class="bg-elevated rounded-xl p-4"
          >
            <h3 class="text-sm font-medium text-muted mb-2">
              {{ m.label }}
            </h3>
            <DeferredChart
              :option="chartOptionsMap.get(String(m.key))!"
              height="180px"
            />
          </div>
        </div>
      </template>
      <template v-else>
        <FinancialTable
          :data="tableData"
          :columns="yearColumns"
          :period="period"
        />
      </template>
    </template>
    <EmptyState
      v-else
      icon="i-lucide-gauge"
    />
  </div>
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types'
import { createMetricConfigs, CATEGORY_ITEMS_I18N_KEYS } from '~/config/keyMetricsConfig'

const props = defineProps<{ symbol: string, stockCurrency: string }>()
const { finance } = useAppConfig()
const period = ref<FinancialPeriod>(finance.defaultPeriod)
const periodItems = usePeriodItems()

const symbolRef = toRef(props, 'symbol')
const stockCurrencyRef = toRef(props, 'stockCurrency')
const {
  data,
  error,
  status,
  refresh,
  sortedMetrics,
  sortedRatios,
  xLabel,
  currency,
  yearColumns,
  buildTableRows,
} = useKeyMetricsData(symbolRef, period, stockCurrencyRef)

const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const { formatCompact, formatRatio, formatPercent, formatDays, formatPrice } = useFormatters()
const { t } = useI18n()

const hasLoaded = useHasLoaded(status)
const viewMode = ref<'chart' | 'table'>('chart')
const { range, rangeItems, sliceCount } = useChartRange(period)
const activeCategory = ref('valuation')

const metrics = computed(() => createMetricConfigs(colors))

const categoryItems = computed(() =>
  CATEGORY_ITEMS_I18N_KEYS.map(item => ({
    label: t(item.labelKey),
    value: item.value,
  })),
)

const filteredMetrics = computed(() =>
  activeCategory.value === 'all'
    ? metrics.value
    : metrics.value.filter(m => m.category === activeCategory.value),
)

const tableData = computed(() => {
  if (!data.value?.length) return []

  return buildTableRows(
    filteredMetrics.value,
    sortedMetrics.value,
    sortedRatios.value,
    xLabel,
    { formatRatio, formatPercent, formatCompact, formatDays, formatPrice },
    currency.value,
  )
})

const { chartOptionsMap } = useKeyMetricsChart({
  metricConfigs: filteredMetrics,
  sortedMetrics,
  sortedRatios,
  xLabel,
  sliceCount,
  colors,
  axisColor,
  splitColor,
  currency,
})
</script>
