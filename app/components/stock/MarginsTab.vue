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
        :title="$t('stockDetail.charts.marginTrends')"
        :ranges="finance.chartRanges"
      >
        <AreaChart
          :data="chartSliced"
          :height="280"
          :categories="marginCategories"
          :x-formatter="chartXFmt"
          :hide-legend="false"
          :hide-y-axis="false"
          :y-formatter="(v: number) => formatCompact(v) + '%'"
          :curve-type="CurveType.MonotoneX"
          :gradient-stops="areaGradient"
          :line-width="2"
          :duration="600"
        />
      </ChartCard>
    </template>
    <template v-else>
      <FinancialTable
        :data="marginsTableData"
        :columns="yearColumns"
      />
    </template>
  </div>
  <EmptyState
    v-else
    icon="i-lucide-percent"
  />
</template>

<script setup lang="ts">
import { CurveType } from 'vue-chrts'
import type { FinancialPeriod } from '~/types'

const props = defineProps<{ symbol: string, period: FinancialPeriod }>()

const symbolRef = toRef(props, 'symbol')
const periodRef = toRef(props, 'period')
const { data, error, status, refresh, marginChartData, marginsTableData, yearColumns }
  = useIncomeData(symbolRef, periodRef)
const { colors, areaGradient } = useChartTheme()
const { finance } = useAppConfig()
const { formatCompact } = useFormatters()

const marginCategories = {
  gross: { name: 'Gross Margin', color: colors.secondary },
  operating: { name: 'Operating Margin', color: colors.primary },
  net: { name: 'Net Margin', color: colors.tertiary },
}

const viewMode = ref<'chart' | 'table'>('chart')
const range = ref(finance.defaultChartRange)

const chartSliced = computed(() => marginChartData.value.slice(-parseInt(range.value)))
const chartXFmt = computed(() => (i: number) => chartSliced.value[i]?.year ?? '')
</script>
