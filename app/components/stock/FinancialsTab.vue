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
          v-model="rangeRevenue"
          :title="$t('stockDetail.charts.revenueVsNet')"
          :ranges="finance.chartRanges"
        >
          <BarChart
            :data="revenueSliced"
            :height="240"
            :categories="revenueCategories"
            :y-axis="['revenue', 'netIncome']"
            :x-formatter="revenueXFmt"
            :hide-legend="false"
            :hide-y-axis="false"
            :y-formatter="(v: number) => formatCompact(v)"
            :radius="barDefaults.radius"
            :bar-padding="barDefaults.barPadding"
            :duration="600"
          />
        </ChartCard>
        <ChartCard
          v-model="rangeEps"
          :title="$t('stockDetail.charts.eps')"
          :ranges="finance.chartRanges"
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
import type { FinancialPeriod } from '~/types/index'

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
  yearColumns,
} = useIncomeData(symbolRef, periodRef)
const { colors, barDefaults } = useChartTheme()
const { finance } = useAppConfig()
const { formatCompact } = useFormatters()

const revenueCategories = {
  revenue: { name: 'Revenue', color: colors.primary },
  netIncome: { name: 'Net Income', color: colors.secondary },
}
const epsCategories = {
  epsDiluted: { name: 'EPS (Diluted)', color: colors.primary },
}

const viewMode = ref<'chart' | 'table'>('chart')
const rangeRevenue = ref(finance.defaultChartRange)
const rangeEps = ref(finance.defaultChartRange)

const revenueSliced = computed(() => revenueChartData.value.slice(-parseInt(rangeRevenue.value)))
const epsSliced = computed(() => epsChartData.value.slice(-parseInt(rangeEps.value)))
const revenueXFmt = computed(() => (i: number) => revenueSliced.value[i]?.year ?? '')
const epsXFmt = computed(() => (i: number) => epsSliced.value[i]?.year ?? '')
</script>
