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
      <ChartCard
        v-model="range"
        :title="$t('stockDetail.charts.cashFlowBreakdown')"
        :ranges="chartRanges"
      >
        <BarChart
          :data="chartSliced"
          :height="280"
          :categories="cashFlowCategories"
          :y-axis="['operating', 'investing', 'financing']"
          :x-formatter="chartXFmt"
          :hide-legend="false"
          :hide-y-axis="false"
          :y-formatter="compactFormatter"
          :radius="barDefaults.radius"
          :bar-padding="barDefaults.barPadding"
          :duration="600"
        />
      </ChartCard>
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
    icon="i-lucide-banknote"
  />
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types/api-models'

const props = defineProps<{ symbol: string, period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')
const { data, error, status, refresh, chartData, tableData, yearColumns } = useCashFlowData(
  symbolRef,
  periodRef
)
const {
  barDefaults,
  cashFlowCategories,
  chartRanges,
  sliceByRange,
  makeXFormatter,
  compactFormatter
} = useChartTheme()

const viewMode = ref<'chart' | 'table'>('chart')
const range = ref('5Y')

const chartSliced = computed(() => sliceByRange(chartData.value, range.value))
const chartXFmt = computed(() => makeXFormatter(chartSliced.value))
</script>
