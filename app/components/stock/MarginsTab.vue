<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState v-else-if="error" :retry="refresh" />
  <div v-else-if="data?.length" class="space-y-4 pt-4">
    <div class="flex items-center justify-end">
      <UButton
        :icon="viewMode === 'chart' ? 'i-lucide-table' : 'i-lucide-bar-chart-3'"
        variant="ghost"
        color="neutral"
        size="xs"
        class="cursor-pointer"
        @click="viewMode = viewMode === 'chart' ? 'table' : 'chart'"
      >
        {{ viewMode === 'chart' ? $t('stockDetail.tabs.tableView') : $t('stockDetail.tabs.chartView') }}
      </UButton>
    </div>

    <template v-if="viewMode === 'chart'">
      <ChartCard :title="$t('stockDetail.charts.marginTrends')" :ranges="chartRanges" v-model="range">
        <AreaChart :data="chartSliced" :height="280" :categories="marginCategories" :xFormatter="chartXFmt" :hideLegend="false" :hideYAxis="false" :yFormatter="pctFormatter" :curveType="CurveType.MonotoneX" :gradientStops="areaGradient" :lineWidth="2" :duration="600" />
      </ChartCard>
    </template>
    <template v-else>
      <FinancialTable :data="marginsTableData" :columns="yearColumns" />
    </template>
  </div>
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
