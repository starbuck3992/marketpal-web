<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <div
    v-else-if="data?.length"
    class="space-y-4 pt-4"
  >
    <div class="flex items-center justify-end">
      <UButton
        :icon="viewMode === 'chart' ? 'i-lucide-table' : 'i-lucide-bar-chart-3'"
        variant="ghost"
        color="neutral"
        size="xs"
        class="cursor-pointer"
        @click="viewMode = viewMode === 'chart' ? 'table' : 'chart'"
      >
        {{
          viewMode === 'chart' ? $t('stockDetail.tabs.tableView') : $t('stockDetail.tabs.chartView')
        }}
      </UButton>
    </div>

    <template v-if="viewMode === 'chart'">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartCard
          v-model="rangeRevenue"
          :title="$t('stockDetail.charts.revenueVsNet')"
          :ranges="chartRanges"
        >
          <BarChart
            :data="revenueSliced"
            :height="240"
            :categories="revenueCategories"
            :y-axis="['revenue', 'netIncome']"
            :x-formatter="revenueXFmt"
            :hide-legend="false"
            :hide-y-axis="false"
            :y-formatter="compactFormatter"
            :radius="barDefaults.radius"
            :bar-padding="barDefaults.barPadding"
            :duration="600"
          />
        </ChartCard>
        <ChartCard
          v-model="rangeEps"
          :title="$t('stockDetail.charts.eps')"
          :ranges="chartRanges"
        >
          <BarChart
            :data="epsSliced"
            :height="240"
            :categories="epsCategories"
            :y-axis="['epsDiluted']"
            :x-formatter="epsXFmt"
            :hide-legend="false"
            :hide-y-axis="false"
            :radius="barDefaults.radius"
            :bar-padding="0.2"
            :duration="600"
          />
        </ChartCard>
      </div>
    </template>
    <template v-else>
      <FinancialTable
        :data="financialsTableData"
        :columns="yearColumns"
      />
    </template>
  </div>
  <EmptyState
    v-else
    icon="i-lucide-bar-chart-3"
  />
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types/api-models'

const props = defineProps<{ symbol: string, period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')
const {
  data,
  error,
  status,
  refresh,
  revenueChartData,
  epsChartData,
  financialsTableData,
  yearColumns
} = useIncomeData(symbolRef, periodRef)
const {
  barDefaults,
  revenueCategories,
  epsCategories,
  chartRanges,
  sliceByRange,
  makeXFormatter,
  compactFormatter
} = useChartTheme()

const viewMode = ref<'chart' | 'table'>('chart')
const rangeRevenue = ref('5Y')
const rangeEps = ref('5Y')

const revenueSliced = computed(() => sliceByRange(revenueChartData.value, rangeRevenue.value))
const epsSliced = computed(() => sliceByRange(epsChartData.value, rangeEps.value))
const revenueXFmt = computed(() => makeXFormatter(revenueSliced.value))
const epsXFmt = computed(() => makeXFormatter(epsSliced.value))
</script>
