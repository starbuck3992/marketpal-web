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
      <ChartCard
        v-model="range"
        :title="$t('stockDetail.charts.cashFlowBreakdown')"
        :ranges="finance.chartRanges"
      >
        <BarChart
          :data="chartSliced"
          :height="280"
          :categories="cashFlowCategories"
          :y-axis="['operating', 'investing', 'financing']"
          :x-formatter="chartXFmt"
          :hide-legend="false"
          :hide-y-axis="false"
          :y-formatter="(v: number) => formatCompact(v)"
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
import type { FinancialPeriod } from '~/types'

const props = defineProps<{ symbol: string, period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')
const { data, error, status, refresh, chartData, tableData, yearColumns } = useCashFlowData(
  symbolRef,
  periodRef,
)
const { colors, barDefaults } = useChartTheme()
const { finance } = useAppConfig()
const { formatCompact } = useFormatters()

const cashFlowCategories = {
  operating: { name: 'Operating', color: colors.secondary },
  investing: { name: 'Investing', color: colors.neutral },
  financing: { name: 'Financing', color: colors.negative },
}

const viewMode = ref<'chart' | 'table'>('chart')
const range = ref(finance.defaultChartRange)

const chartSliced = computed(() => chartData.value.slice(-parseInt(range.value)))
const chartXFmt = computed(() => (i: number) => chartSliced.value[i]?.year ?? '')
</script>
