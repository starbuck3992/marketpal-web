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
          v-model="rangeBalance"
          :title="$t('stockDetail.charts.assetsVsLiabilities')"
          :ranges="chartRanges"
        >
          <BarChart
            :data="balanceSliced"
            :height="240"
            :categories="balanceCategories"
            :y-axis="['totalAssets', 'totalLiabilities']"
            :x-formatter="balanceXFmt"
            :hide-legend="false"
            :hide-y-axis="false"
            :y-formatter="compactFormatter"
            :radius="barDefaults.radius"
            :bar-padding="barDefaults.barPadding"
            :duration="600"
          />
        </ChartCard>
        <ChartCard
          v-model="rangeDebtEquity"
          :title="$t('stockDetail.charts.debtToEquity')"
          :ranges="chartRanges"
        >
          <AreaChart
            :data="debtEquitySliced"
            :height="240"
            :categories="debtEquityCategories"
            :x-formatter="debtEquityXFmt"
            :hide-legend="false"
            :hide-y-axis="false"
            :curve-type="CurveType.MonotoneX"
            :gradient-stops="areaGradient"
            :line-width="2"
            :duration="600"
          />
        </ChartCard>
      </div>
    </template>
    <template v-else>
      <FinancialTable
        :data="tableData"
        :columns="yearColumns"
      />
    </template>
  </div>
  <EmptyState
    v-else
    icon="i-lucide-scale"
  />
</template>

<script setup lang="ts">
import { CurveType } from 'vue-chrts'
import type { FinancialPeriod } from '~/types/api-models'

const props = defineProps<{ symbol: string, period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')
const {
  data,
  error,
  status,
  refresh,
  balanceChartData,
  debtEquityChartData,
  tableData,
  yearColumns
} = useBalanceData(symbolRef, periodRef)
const {
  areaGradient,
  barDefaults,
  balanceCategories,
  debtEquityCategories,
  chartRanges,
  sliceByRange,
  makeXFormatter,
  compactFormatter
} = useChartTheme()

const viewMode = ref<'chart' | 'table'>('chart')
const rangeBalance = ref('5Y')
const rangeDebtEquity = ref('5Y')

const balanceSliced = computed(() => sliceByRange(balanceChartData.value, rangeBalance.value))
const debtEquitySliced = computed(() =>
  sliceByRange(debtEquityChartData.value, rangeDebtEquity.value)
)
const balanceXFmt = computed(() => makeXFormatter(balanceSliced.value))
const debtEquityXFmt = computed(() => makeXFormatter(debtEquitySliced.value))
</script>
