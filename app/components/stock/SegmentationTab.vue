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
        <ViewToggle
          v-model="period"
          :items="periodItems"
        />
        <ViewToggle
          v-model="activeTab"
          :items="segTabs"
        />
        <ViewToggle
          v-if="activeView === 'chart'"
          v-model="chartRange"
          :items="rangeItems"
        />
      </ScrollPills>
      <ViewToggle
        v-model="activeView"
        class="self-end sm:self-auto shrink-0"
      />
    </div>

    <div
      v-if="status === 'pending'"
      class="flex items-center justify-center py-16"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="size-5 animate-spin text-dimmed"
      />
    </div>
    <ClientOnly v-else-if="hasData">
      <div
        v-if="activeView === 'chart'"
        class="space-y-4"
      >
        <div class="bg-elevated rounded-xl p-4">
          <h3 class="text-sm font-medium text-muted mb-2">
            {{ chartTitle }}
          </h3>
          <DeferredChart
            :option="chartOption"
            height="320px"
          />
        </div>

        <div class="bg-elevated rounded-xl p-4">
          <DeferredChart
            :option="sankeyOption"
            height="300px"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            v-for="seg in perSegmentCharts"
            :key="seg.name"
            class="bg-elevated rounded-xl p-4"
          >
            <h3 class="text-sm font-medium text-muted mb-2">
              {{ seg.name }}
            </h3>
            <DeferredChart
              :option="seg.option"
              height="200px"
            />
          </div>
        </div>
      </div>

      <UTable
        v-else
        :data="segTableData"
        :columns="segTableColumns"
        :column-pinning="{ left: ['segment'] }"
      >
        <template #segment-cell="{ row }">
          <span class="text-highlighted font-medium whitespace-nowrap">
            {{ row.original.segment }}
          </span>
        </template>
        <template #yoy-cell="{ row }">
          <span
            class="tabular-nums font-medium"
            :class="Number(row.original._yoyRaw) >= 0
              ? 'text-success-600 dark:text-success-400'
              : 'text-error-600 dark:text-error-400'
            "
          >
            {{ row.original.yoy }}
          </span>
        </template>
      </UTable>
    </ClientOnly>
    <EmptyState
      v-else
      icon="i-lucide-pie-chart"
    />
  </div>
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types'

const props = defineProps<{ symbol: string, stockCurrency: string }>()
const { finance } = useAppConfig()
const period = ref<FinancialPeriod>(finance.defaultPeriod)
const periodItems = usePeriodItems()

const { t } = useI18n()
const { formatCompact, formatPercent } = useFormatters()
const { segmentColors } = useChartTheme()

const { status, error, refresh, hasData, currency, product: productData, geo: geoData }
  = useSegmentationData(toRef(props, 'symbol'), toRef(props, 'stockCurrency'), period)

const hasLoaded = useHasLoaded(status)

const segTabs = [
  { label: t('stockDetail.segmentation.product'), value: 'product' as const },
  { label: t('stockDetail.segmentation.geographic'), value: 'geo' as const },
]
const activeTab = ref<'product' | 'geo'>('product')
const activeView = ref<'chart' | 'table'>('chart')
const { range: chartRange, rangeItems, sliceCount } = useChartRange(period)

const current = computed(() => (activeTab.value === 'product' ? productData.value : geoData.value))
const currentKeys = computed(() => current.value.keys)
const currentAllKeys = computed(() => current.value.allKeys)
const currentYears = computed(() => current.value.years)
const currentRows = computed(() => current.value.rows)
const chartSliced = computed(() => current.value.stackedData.slice(-sliceCount.value))
const rawSlicedForTooltip = computed(() => current.value.rawStacked.slice(-sliceCount.value))
const otherLabel = computed(() => t('stockDetail.segmentation.other'))

const segTableColumns = computed(() => [
  { accessorKey: 'segment', header: t('stockDetail.segmentation.segment'), id: 'segment' },
  ...currentYears.value.map(y => ({
    accessorKey: String(y),
    header: String(y),
    id: String(y),
    meta: { class: { th: 'text-right whitespace-nowrap', td: 'text-right tabular-nums text-toned whitespace-nowrap' } },
  })),
  {
    accessorKey: 'pctTotal',
    header: '% Total',
    id: 'pctTotal',
    meta: { class: { th: 'text-right whitespace-nowrap', td: 'text-right tabular-nums text-toned font-medium whitespace-nowrap' } },
  },
  {
    accessorKey: 'yoy',
    header: 'YoY',
    id: 'yoy',
    meta: { class: { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' } },
  },
])

const segTableData = computed(() =>
  currentRows.value.map(seg => {
    const row: Record<string, unknown> = {
      segment: seg.name,
      pctTotal: formatPercent(seg.pct),
      yoy: (seg.yoy >= 0 ? '+' : '') + formatPercent(seg.yoy),
      _yoyRaw: seg.yoy,
    }
    for (const y of currentYears.value) {
      row[String(y)] = formatCompact(seg.byYear[y] ?? 0, currency.value)
    }
    return row
  }),
)

const chartTitle = computed(() => {
  const type = activeTab.value === 'product'
    ? t('stockDetail.segmentation.product')
    : t('stockDetail.segmentation.geographic')
  const periodLabel = period.value === 'FY'
    ? t('stockDetail.period.annual')
    : t('stockDetail.period.quarterly')
  return t('stockDetail.segmentation.chartTitle', { type, period: periodLabel })
})

const {
  stackedChartOption: chartOption,
  segmentChartOption,
  sankeyChartOption,
} = useSegmentationChart({
  keys: currentKeys,
  allKeys: currentAllKeys,
  stackedData: chartSliced,
  rawStacked: rawSlicedForTooltip,
  otherLabel,
  currency,
})

const sankeyOption = computed(() =>
  sankeyChartOption(
    currentRows.value,
    t('stockDetail.segmentation.totalRevenue'),
  ),
)

const perSegmentCharts = computed(() => {
  const sliced = rawSlicedForTooltip.value
  const years = sliced.map(d => String(d.year ?? ''))
  const results: { name: string, option: ECOption }[] = []

  for (const [i, key] of current.value.allKeys.entries()) {
    const values = sliced.map(d => Number(d[key]) || 0)
    if (values.some(v => v !== 0)) {
      results.push({
        name: key,
        option: segmentChartOption(years, values, segmentColors[i % segmentColors.length]!),
      })
    }
  }

  return results
})
</script>
