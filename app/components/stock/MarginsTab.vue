<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <CollapsibleSection
    v-else-if="data?.length"
    :title="$t('stockDetail.tabs.marginsRatios')"
    storageKey="stock-margins"
    :viewMode="viewMode"
    @toggleView="viewMode = viewMode === 'chart' ? 'table' : 'chart'"
  >
    <template v-if="viewMode === 'chart'">
      <ChartCard :title="$t('stockDetail.charts.marginTrends')" :ranges="chartRanges" v-model="range">
        <AreaChart :data="chartSliced" :height="260" :categories="marginCategories" :xFormatter="chartXFmt" :hideLegend="false" :hideYAxis="false" :yFormatter="pctFormatter" :curveType="CurveType.MonotoneX" :gradientStops="areaGradient" :lineWidth="2" :duration="600" />
      </ChartCard>
    </template>
    <template v-else>
      <FinancialTable :data="marginsTableData" :columns="yearColumns" />
    </template>
  </CollapsibleSection>
  <EmptyState v-else icon="i-lucide-percent" />
</template>

<script setup lang="ts">
import { CurveType } from 'vue-chrts'
import type { FinancialPeriod } from '~/types/api-models'

const props = defineProps<{ symbol: string; period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')
const { data, error, status, refresh, marginChartData, marginsTableData, yearColumns } = useIncomeData(symbolRef, periodRef)
const { areaGradient, marginCategories, chartRanges, sliceByRange, makeXFormatter, pctFormatter } = useChartTheme()

const viewMode = ref<'chart' | 'table'>('chart')
const range = ref('5Y')

const chartSliced = computed(() => sliceByRange(marginChartData.value, range.value))
const chartXFmt = computed(() => makeXFormatter(chartSliced.value))
</script>
