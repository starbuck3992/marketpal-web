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
      <ViewToggle v-model="viewMode" />
    </div>

    <template v-if="viewMode === 'chart'">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartCard
          v-model="rangeBalance"
          :title="$t('stockDetail.charts.assetsVsLiabilities')"
          :ranges="finance.chartRanges"
        >
          <BarChart
            :data="balanceSliced"
            :height="240"
            :categories="balanceCategories"
            :y-axis="['totalAssets', 'totalLiabilities']"
            :x-formatter="balanceXFmt"
            :hide-legend="false"
            :hide-y-axis="false"
            :y-formatter="(v: number) => formatCompact(v)"
            :radius="barDefaults.radius"
            :bar-padding="barDefaults.barPadding"
            :duration="600"
          />
        </ChartCard>
        <ChartCard
          v-model="rangeDebtEquity"
          :title="$t('stockDetail.charts.debtToEquity')"
          :ranges="finance.chartRanges"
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
import type { FinancialPeriod } from '~/types'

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
  yearColumns,
} = useBalanceData(symbolRef, periodRef)
const { colors, areaGradient, barDefaults } = useChartTheme()
const { finance } = useAppConfig()
const { formatCompact } = useFormatters()

const balanceCategories = {
  totalAssets: { name: 'Total Assets', color: colors.primary },
  totalLiabilities: { name: 'Total Liabilities', color: colors.negative },
}
const debtEquityCategories = {
  debtToEquity: { name: 'Debt/Equity', color: colors.neutral },
}

const viewMode = ref<'chart' | 'table'>('chart')
const rangeBalance = ref(finance.defaultChartRange)
const rangeDebtEquity = ref(finance.defaultChartRange)

const balanceSliced = computed(() => balanceChartData.value.slice(-parseInt(rangeBalance.value)))
const debtEquitySliced = computed(() =>
  debtEquityChartData.value.slice(-parseInt(rangeDebtEquity.value)),
)
const balanceXFmt = computed(() => (i: number) => balanceSliced.value[i]?.year ?? '')
const debtEquityXFmt = computed(() => (i: number) => debtEquitySliced.value[i]?.year ?? '')
</script>
