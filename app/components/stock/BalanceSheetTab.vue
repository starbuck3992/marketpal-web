<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <CollapsibleSection
    v-else-if="data?.length"
    :title="$t('stockDetail.tabs.balanceSheet')"
    storageKey="stock-balance"
    :viewMode="viewMode"
    @toggleView="viewMode = viewMode === 'chart' ? 'table' : 'chart'"
  >
    <template v-if="viewMode === 'chart'">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ChartCard :title="$t('stockDetail.charts.assetsVsLiabilities')" :ranges="chartRanges" v-model="rangeBalance">
          <BarChart :data="balanceSliced" :height="240" :categories="balanceCategories" :yAxis="['totalAssets', 'totalLiabilities']" :xFormatter="balanceXFmt" :hideLegend="false" :hideYAxis="false" :yFormatter="compactFormatter" :radius="barDefaults.radius" :barPadding="barDefaults.barPadding" :duration="600" />
        </ChartCard>
        <ChartCard :title="$t('stockDetail.charts.debtToEquity')" :ranges="chartRanges" v-model="rangeDebtEquity">
          <AreaChart :data="debtEquitySliced" :height="240" :categories="debtEquityCategories" :xFormatter="debtEquityXFmt" :hideLegend="false" :hideYAxis="false" :curveType="CurveType.MonotoneX" :gradientStops="areaGradient" :lineWidth="2" :duration="600" />
        </ChartCard>
      </div>
    </template>
    <template v-else>
      <FinancialTable :data="tableData" :columns="yearColumns" />
    </template>
  </CollapsibleSection>
  <EmptyState v-else icon="i-lucide-scale" />
</template>

<script setup lang="ts">
import { CurveType } from 'vue-chrts'
import type { FinancialPeriod } from '~/types/api-models'

const props = defineProps<{ symbol: string; period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')
const { data, error, status, refresh, balanceChartData, debtEquityChartData, tableData, yearColumns } = useBalanceData(symbolRef, periodRef)
const { areaGradient, barDefaults, balanceCategories, debtEquityCategories, chartRanges, sliceByRange, makeXFormatter, compactFormatter } = useChartTheme()

const viewMode = ref<'chart' | 'table'>('chart')
const rangeBalance = ref('5Y')
const rangeDebtEquity = ref('5Y')

const balanceSliced = computed(() => sliceByRange(balanceChartData.value, rangeBalance.value))
const debtEquitySliced = computed(() => sliceByRange(debtEquityChartData.value, rangeDebtEquity.value))
const balanceXFmt = computed(() => makeXFormatter(balanceSliced.value))
const debtEquityXFmt = computed(() => makeXFormatter(debtEquitySliced.value))
</script>
