<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <ClientOnly v-else-if="hasData">
    <div class="space-y-4 pt-4">
      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <ScrollPills v-if="activeView === 'chart'">
          <ViewToggle
            v-model="activeTab"
            :items="segTabs"
          />
          <ViewToggle
            v-model="chartRange"
            :items="rangeItems"
          />
        </ScrollPills>
        <ViewToggle
          v-else
          v-model="activeTab"
          :items="segTabs"
        />
        <ViewToggle
          v-model="activeView"
          class="self-end sm:self-auto shrink-0"
        />
      </div>

      <div v-if="activeView === 'chart'">
        <div class="bg-elevated rounded-xl p-4">
          <h3 class="text-sm font-medium text-muted mb-2">
            {{ chartTitle }}
          </h3>
          <DeferredChart
            :option="chartOption"
            height="320px"
          />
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
    </div>
  </ClientOnly>
  <EmptyState
    v-else
    icon="i-lucide-pie-chart"
  />
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types'

const props = defineProps<{ symbol: string, stockCurrency: string, period: FinancialPeriod }>()

const { t } = useI18n()
const { formatCompact, formatPercent } = useFormatters()
const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const { finance } = useAppConfig()

const { status, error, refresh, hasData, currency, product: productData, geo: geoData }
  = useSegmentationData(toRef(props, 'symbol'), toRef(props, 'stockCurrency'), toRef(props, 'period'))

const segmentColors = [
  colors.primary, colors.secondary, colors.tertiary, colors.negative,
  colors.neutral, colors.primaryLight, '#A8D8EA', '#E0C4A8',
]

const segTabs = [
  { label: t('stockDetail.segmentation.product'), value: 'product' as const },
  { label: t('stockDetail.segmentation.geographic'), value: 'geo' as const },
]
const activeTab = ref<'product' | 'geo'>('product')
const activeView = ref<'chart' | 'table'>('chart')
const chartRange = ref<string>(finance.defaultChartRange)
const rangeItems = finance.chartRanges.map((r: string) => ({ label: r, value: r }))

const current = computed(() => (activeTab.value === 'product' ? productData.value : geoData.value))
const currentKeys = computed(() => current.value.keys)
const currentYears = computed(() => current.value.years)
const currentRows = computed(() => current.value.rows)
const chartSliced = computed(() => current.value.stackedData.slice(-parseInt(chartRange.value)))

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
  const period = props.period === 'FY'
    ? t('stockDetail.period.annual')
    : t('stockDetail.period.quarterly')
  return t('stockDetail.segmentation.chartTitle', { type, period })
})

const chartOption = computed<ECOption>(() => ({
  grid: { left: 60, right: 16, top: 32, bottom: 32 },
  legend: {
    top: 0,
    textStyle: { fontSize: 11, color: axisColor.value },
    type: 'scroll',
  },
  tooltip: {
    trigger: 'axis',
    formatter: (params: unknown) => {
      const items = Array.isArray(params) ? params as Record<string, unknown>[] : [params as Record<string, unknown>]
      const year = (items[0]?.axisValue as string) ?? ''
      const rows = items
        .map(p => `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background:${p.color};margin-right:6px"></span>${p.seriesName}: <b>${formatCompact(p.value as number, currency.value)}</b>`)
        .join('<br/>')
      return `<div style="font-size:12px"><b>${year}</b><br/>${rows}</div>`
    },
  },
  xAxis: {
    type: 'category',
    data: chartSliced.value.map(d => String(d.year ?? '')),
    axisLabel: { fontSize: 11, color: axisColor.value },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  yAxis: {
    type: 'value',
    axisLabel: { formatter: (v: number) => formatCompact(v), fontSize: 11, color: axisColor.value },
    splitLine: { lineStyle: { color: splitColor.value } },
  },
  series: currentKeys.value.map((key, i) => ({
    name: key,
    type: 'bar' as const,
    stack: 'total',
    data: chartSliced.value.map(d => Number(d[key]) || 0),
    itemStyle: {
      color: segmentColors[i % segmentColors.length],
      borderRadius: i === currentKeys.value.length - 1 ? [4, 4, 0, 0] : [0, 0, 0, 0],
    },
  })),
  animation: true,
  animationDuration: 600,
}))
</script>
