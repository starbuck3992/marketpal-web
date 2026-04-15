<template>
  <TabSkeleton v-if="!hasLoaded && (status === 'idle' || status === 'pending')" />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <div
    v-else
    class="space-y-4 pt-4"
  >
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
      <ScrollPills>
        <ViewToggle v-model="period" :items="periodItems" />
        <ViewToggle
          v-model="activeCategory"
          :items="categoryItems"
        />
        <ViewToggle
          v-model="range"
          :items="rangeItems"
        />
      </ScrollPills>
    </div>

    <div v-if="status === 'pending'" class="flex items-center justify-center py-16">
      <UIcon name="i-lucide-loader-2" class="size-5 animate-spin text-dimmed" />
    </div>
    <template v-else-if="data?.length">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="m in filteredMetrics"
          :key="m.key"
          class="bg-elevated rounded-xl p-4"
        >
          <h3 class="text-sm font-medium text-muted mb-2">
            {{ m.label }}
          </h3>
          <DeferredChart
            :option="chartOptionsMap.get(m.key)!"
            height="180px"
          />
        </div>
      </div>
    </template>
    <EmptyState
      v-else
      icon="i-lucide-gauge"
    />
  </div>
</template>

<script setup lang="ts">
import type { KeyMetrics, Ratios } from '~/types/api-models'
import type { FinancialPeriod } from '~/types'

const props = defineProps<{ symbol: string, stockCurrency: string }>()
const { finance } = useAppConfig()
const period = ref<FinancialPeriod>(finance.defaultPeriod)
const periodItems = usePeriodItems()

const symbolRef = toRef(props, 'symbol')
const {
  data,
  error,
  status,
  refresh,
  sortedMetrics,
  sortedRatios,
  xLabel,
} = useKeyMetricsData(symbolRef, period)

const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const { formatCompact, formatRatio, formatPercent, formatDays, formatPrice } = useFormatters()
const { t } = useI18n()

const hasLoaded = useHasLoaded(status)
const { range, rangeItems, sliceCount } = useChartRange(period)
const activeCategory = ref('valuation')

const categoryItems = [
  { label: t('stockDetail.metrics.valuation'), value: 'valuation' },
  { label: t('stockDetail.metrics.margins'), value: 'margins' },
  { label: t('stockDetail.metrics.returns'), value: 'returns' },
  { label: t('stockDetail.metrics.yields'), value: 'yield' },
  { label: t('stockDetail.metrics.dividend'), value: 'dividend' },
  { label: t('stockDetail.metrics.leverage'), value: 'leverage' },
  { label: t('stockDetail.metrics.efficiency'), value: 'efficiency' },
  { label: t('stockDetail.metrics.ratios'), value: 'ratios' },
  { label: t('stockDetail.metrics.perShare'), value: 'perShare' },
  { label: t('stockDetail.metrics.absoluteValue'), value: 'absolute' },
  { label: t('stockDetail.metrics.all'), value: 'all' },
]

type CategoryKey
  = | 'valuation'
    | 'margins'
    | 'returns'
    | 'yield'
    | 'dividend'
    | 'leverage'
    | 'efficiency'
    | 'ratios'
    | 'perShare'
    | 'absolute'
    | 'all'
type FormatType = 'ratio' | 'pct' | 'compact' | 'days' | 'price'
type Source = 'metrics' | 'ratios'

interface MetricConfig {
  key: keyof KeyMetrics | keyof Ratios
  source: Source
  label: string
  category: CategoryKey
  format: FormatType
  color: string
}

const metrics: MetricConfig[] = [
  // Valuation
  { key: 'priceToEarningsRatio', source: 'ratios', label: 'P/E', category: 'valuation', format: 'ratio', color: colors.primary },
  { key: 'priceToEarningsGrowthRatio', source: 'ratios', label: 'PEG', category: 'valuation', format: 'ratio', color: colors.secondary },
  { key: 'priceToBookRatio', source: 'ratios', label: 'P/B', category: 'valuation', format: 'ratio', color: colors.tertiary },
  { key: 'priceToSalesRatio', source: 'ratios', label: 'P/S', category: 'valuation', format: 'ratio', color: colors.primaryLight },
  { key: 'priceToFreeCashFlowRatio', source: 'ratios', label: 'P/FCF', category: 'valuation', format: 'ratio', color: colors.negative },
  { key: 'priceToOperatingCashFlowRatio', source: 'ratios', label: 'P/OCF', category: 'valuation', format: 'ratio', color: colors.primary },
  { key: 'evToEbitda', source: 'metrics', label: 'EV/EBITDA', category: 'valuation', format: 'ratio', color: colors.secondary },
  { key: 'evToSales', source: 'metrics', label: 'EV/Sales', category: 'valuation', format: 'ratio', color: colors.tertiary },
  { key: 'evToOperatingCashFlow', source: 'metrics', label: 'EV/OCF', category: 'valuation', format: 'ratio', color: colors.neutral },
  { key: 'evToFreeCashFlow', source: 'metrics', label: 'EV/FCF', category: 'valuation', format: 'ratio', color: colors.primaryLight },
  { key: 'enterpriseValueMultiple', source: 'ratios', label: 'EV Multiple', category: 'valuation', format: 'ratio', color: colors.negative },
  { key: 'netDebtToEbitda', source: 'metrics', label: 'Net Debt/EBITDA', category: 'valuation', format: 'ratio', color: colors.primary },
  { key: 'priceToFairValue', source: 'ratios', label: 'Price/Fair Value', category: 'valuation', format: 'ratio', color: colors.secondary },
  { key: 'debtToMarketCap', source: 'ratios', label: 'Debt/Market Cap', category: 'valuation', format: 'ratio', color: colors.tertiary },

  // Margins
  { key: 'grossProfitMargin', source: 'ratios', label: 'Gross Margin', category: 'margins', format: 'pct', color: colors.primary },
  { key: 'operatingProfitMargin', source: 'ratios', label: 'Operating Margin', category: 'margins', format: 'pct', color: colors.secondary },
  { key: 'netProfitMargin', source: 'ratios', label: 'Net Margin', category: 'margins', format: 'pct', color: colors.tertiary },
  { key: 'ebitMargin', source: 'ratios', label: 'EBIT Margin', category: 'margins', format: 'pct', color: colors.neutral },
  { key: 'ebitdaMargin', source: 'ratios', label: 'EBITDA Margin', category: 'margins', format: 'pct', color: colors.primaryLight },
  { key: 'pretaxProfitMargin', source: 'ratios', label: 'Pretax Margin', category: 'margins', format: 'pct', color: colors.negative },
  { key: 'continuousOperationsProfitMargin', source: 'ratios', label: 'Continuous Ops Margin', category: 'margins', format: 'pct', color: colors.primary },
  { key: 'bottomLineProfitMargin', source: 'ratios', label: 'Bottom Line Margin', category: 'margins', format: 'pct', color: colors.secondary },

  // Returns
  { key: 'returnOnEquity', source: 'metrics', label: 'ROE', category: 'returns', format: 'pct', color: colors.primary },
  { key: 'returnOnInvestedCapital', source: 'metrics', label: 'ROIC', category: 'returns', format: 'pct', color: colors.secondary },
  { key: 'returnOnAssets', source: 'metrics', label: 'ROA', category: 'returns', format: 'pct', color: colors.tertiary },
  { key: 'operatingReturnOnAssets', source: 'metrics', label: t('stockDetail.metrics.operatingRoa'), category: 'returns', format: 'pct', color: colors.neutral },
  { key: 'returnOnTangibleAssets', source: 'metrics', label: t('stockDetail.metrics.rotangibleAssets'), category: 'returns', format: 'pct', color: colors.primaryLight },
  { key: 'returnOnCapitalEmployed', source: 'metrics', label: 'ROCE', category: 'returns', format: 'pct', color: colors.negative },
  { key: 'incomeQuality', source: 'metrics', label: t('stockDetail.metrics.incomeQuality'), category: 'returns', format: 'ratio', color: colors.primary },

  // Yields
  { key: 'earningsYield', source: 'metrics', label: t('stockDetail.metrics.earningsYield'), category: 'yield', format: 'pct', color: colors.primary },
  { key: 'freeCashFlowYield', source: 'metrics', label: t('stockDetail.metrics.fcfYield'), category: 'yield', format: 'pct', color: colors.secondary },

  // Dividend
  { key: 'dividendYield', source: 'ratios', label: 'Dividend Yield', category: 'dividend', format: 'pct', color: colors.primary },
  { key: 'dividendPayoutRatio', source: 'ratios', label: 'Payout Ratio', category: 'dividend', format: 'pct', color: colors.secondary },
  { key: 'dividendPaidAndCapexCoverageRatio', source: 'ratios', label: 'Div+Capex Coverage', category: 'dividend', format: 'ratio', color: colors.tertiary },

  // Leverage
  { key: 'currentRatio', source: 'metrics', label: t('stockDetail.metrics.currentRatio'), category: 'leverage', format: 'ratio', color: colors.primary },
  { key: 'quickRatio', source: 'ratios', label: 'Quick Ratio', category: 'leverage', format: 'ratio', color: colors.secondary },
  { key: 'cashRatio', source: 'ratios', label: 'Cash Ratio', category: 'leverage', format: 'ratio', color: colors.tertiary },
  { key: 'solvencyRatio', source: 'ratios', label: 'Solvency Ratio', category: 'leverage', format: 'ratio', color: colors.neutral },
  { key: 'debtToEquityRatio', source: 'ratios', label: 'Debt/Equity', category: 'leverage', format: 'ratio', color: colors.negative },
  { key: 'debtToAssetsRatio', source: 'ratios', label: 'Debt/Assets', category: 'leverage', format: 'ratio', color: colors.primaryLight },
  { key: 'debtToCapitalRatio', source: 'ratios', label: 'Debt/Capital', category: 'leverage', format: 'ratio', color: colors.primary },
  { key: 'longTermDebtToCapitalRatio', source: 'ratios', label: 'LT Debt/Capital', category: 'leverage', format: 'ratio', color: colors.secondary },
  { key: 'financialLeverageRatio', source: 'ratios', label: 'Financial Leverage', category: 'leverage', format: 'ratio', color: colors.tertiary },
  { key: 'interestCoverageRatio', source: 'ratios', label: 'Interest Coverage', category: 'leverage', format: 'ratio', color: colors.neutral },
  { key: 'debtServiceCoverageRatio', source: 'ratios', label: 'Debt Service Coverage', category: 'leverage', format: 'ratio', color: colors.negative },
  { key: 'effectiveTaxRate', source: 'ratios', label: 'Effective Tax Rate', category: 'leverage', format: 'pct', color: colors.primaryLight },
  { key: 'taxBurden', source: 'metrics', label: t('stockDetail.metrics.taxBurden'), category: 'leverage', format: 'pct', color: colors.primary },
  { key: 'interestBurden', source: 'metrics', label: t('stockDetail.metrics.interestBurden'), category: 'leverage', format: 'pct', color: colors.secondary },

  // Efficiency
  { key: 'assetTurnover', source: 'ratios', label: 'Asset Turnover', category: 'efficiency', format: 'ratio', color: colors.primary },
  { key: 'fixedAssetTurnover', source: 'ratios', label: 'Fixed Asset Turnover', category: 'efficiency', format: 'ratio', color: colors.secondary },
  { key: 'receivablesTurnover', source: 'ratios', label: 'Receivables Turnover', category: 'efficiency', format: 'ratio', color: colors.tertiary },
  { key: 'payablesTurnover', source: 'ratios', label: 'Payables Turnover', category: 'efficiency', format: 'ratio', color: colors.neutral },
  { key: 'inventoryTurnover', source: 'ratios', label: 'Inventory Turnover', category: 'efficiency', format: 'ratio', color: colors.primaryLight },
  { key: 'workingCapitalTurnoverRatio', source: 'ratios', label: 'Working Capital Turnover', category: 'efficiency', format: 'ratio', color: colors.negative },
  { key: 'daysOfSalesOutstanding', source: 'metrics', label: 'DSO', category: 'efficiency', format: 'days', color: colors.primary },
  { key: 'daysOfPayablesOutstanding', source: 'metrics', label: 'DPO', category: 'efficiency', format: 'days', color: colors.secondary },
  { key: 'daysOfInventoryOutstanding', source: 'metrics', label: t('stockDetail.metrics.inventoryDays'), category: 'efficiency', format: 'days', color: colors.tertiary },
  { key: 'operatingCycle', source: 'metrics', label: t('stockDetail.metrics.operatingCycle'), category: 'efficiency', format: 'days', color: colors.neutral },
  { key: 'cashConversionCycle', source: 'metrics', label: t('stockDetail.metrics.cashConversionCycle'), category: 'efficiency', format: 'days', color: colors.primaryLight },

  // Ratios
  { key: 'capexToOperatingCashFlow', source: 'metrics', label: 'Capex/OCF', category: 'ratios', format: 'pct', color: colors.primary },
  { key: 'capexToRevenue', source: 'metrics', label: 'Capex/Revenue', category: 'ratios', format: 'pct', color: colors.secondary },
  { key: 'capexToDepreciation', source: 'metrics', label: 'Capex/D&A', category: 'ratios', format: 'ratio', color: colors.tertiary },
  { key: 'sgaToRevenue', source: 'metrics', label: 'SGA/Revenue', category: 'ratios', format: 'pct', color: colors.neutral },
  { key: 'rndToRevenue', source: 'metrics', label: 'R&D/Revenue', category: 'ratios', format: 'pct', color: colors.primaryLight },
  { key: 'stockBasedCompensationToRevenue', source: 'metrics', label: 'SBC/Revenue', category: 'ratios', format: 'pct', color: colors.negative },
  { key: 'intangiblesToTotalAssets', source: 'metrics', label: t('stockDetail.metrics.intangiblesToAssets'), category: 'ratios', format: 'pct', color: colors.primary },
  { key: 'freeCashFlowToEquity', source: 'metrics', label: 'FCF/Equity', category: 'ratios', format: 'compact', color: colors.secondary },
  { key: 'freeCashFlowToFirm', source: 'metrics', label: 'FCF/Firm', category: 'ratios', format: 'compact', color: colors.tertiary },
  { key: 'operatingCashFlowRatio', source: 'ratios', label: 'OCF Ratio', category: 'ratios', format: 'ratio', color: colors.neutral },
  { key: 'operatingCashFlowSalesRatio', source: 'ratios', label: 'OCF/Sales', category: 'ratios', format: 'ratio', color: colors.primaryLight },
  { key: 'freeCashFlowOperatingCashFlowRatio', source: 'ratios', label: 'FCF/OCF', category: 'ratios', format: 'ratio', color: colors.negative },
  { key: 'capitalExpenditureCoverageRatio', source: 'ratios', label: 'Capex Coverage', category: 'ratios', format: 'ratio', color: colors.primary },
  { key: 'operatingCashFlowCoverageRatio', source: 'ratios', label: 'OCF Coverage', category: 'ratios', format: 'ratio', color: colors.secondary },
  { key: 'shortTermOperatingCashFlowCoverageRatio', source: 'ratios', label: 'ST OCF Coverage', category: 'ratios', format: 'ratio', color: colors.tertiary },
  { key: 'netIncomePerEbt', source: 'ratios', label: 'NI/EBT', category: 'ratios', format: 'ratio', color: colors.neutral },
  { key: 'ebtPerEbit', source: 'ratios', label: 'EBT/EBIT', category: 'ratios', format: 'ratio', color: colors.primaryLight },

  // Per-share
  { key: 'revenuePerShare', source: 'ratios', label: 'Revenue/Share', category: 'perShare', format: 'price', color: colors.primary },
  { key: 'netIncomePerShare', source: 'ratios', label: 'EPS', category: 'perShare', format: 'price', color: colors.secondary },
  { key: 'bookValuePerShare', source: 'ratios', label: 'Book Value/Share', category: 'perShare', format: 'price', color: colors.tertiary },
  { key: 'tangibleBookValuePerShare', source: 'ratios', label: 'Tangible BV/Share', category: 'perShare', format: 'price', color: colors.neutral },
  { key: 'shareholdersEquityPerShare', source: 'ratios', label: 'Equity/Share', category: 'perShare', format: 'price', color: colors.primaryLight },
  { key: 'cashPerShare', source: 'ratios', label: 'Cash/Share', category: 'perShare', format: 'price', color: colors.negative },
  { key: 'operatingCashFlowPerShare', source: 'ratios', label: 'OCF/Share', category: 'perShare', format: 'price', color: colors.primary },
  { key: 'freeCashFlowPerShare', source: 'ratios', label: 'FCF/Share', category: 'perShare', format: 'price', color: colors.secondary },
  { key: 'capexPerShare', source: 'ratios', label: 'Capex/Share', category: 'perShare', format: 'price', color: colors.tertiary },
  { key: 'interestDebtPerShare', source: 'ratios', label: 'Interest Debt/Share', category: 'perShare', format: 'price', color: colors.neutral },

  // Absolute
  { key: 'marketCap', source: 'metrics', label: t('stockDetail.metrics.marketCap'), category: 'absolute', format: 'compact', color: colors.primary },
  { key: 'enterpriseValue', source: 'metrics', label: 'Enterprise Value', category: 'absolute', format: 'compact', color: colors.secondary },
  { key: 'workingCapital', source: 'metrics', label: t('stockDetail.metrics.workingCapital'), category: 'absolute', format: 'compact', color: colors.tertiary },
  { key: 'investedCapital', source: 'metrics', label: t('stockDetail.metrics.investedCapital'), category: 'absolute', format: 'compact', color: colors.neutral },
  { key: 'tangibleAssetValue', source: 'metrics', label: t('stockDetail.metrics.tangibleAssetValue'), category: 'absolute', format: 'compact', color: colors.primaryLight },
  { key: 'netCurrentAssetValue', source: 'metrics', label: t('stockDetail.metrics.ncav'), category: 'absolute', format: 'compact', color: colors.negative },
  { key: 'grahamNumber', source: 'metrics', label: 'Graham Number', category: 'absolute', format: 'compact', color: colors.primary },
  { key: 'grahamNetNet', source: 'metrics', label: 'Graham Net-Net', category: 'absolute', format: 'compact', color: colors.secondary },
]

const filteredMetrics = computed(() =>
  activeCategory.value === 'all'
    ? metrics
    : metrics.filter(m => m.category === activeCategory.value),
)

function formatValue(value: number, format: FormatType): string {
  switch (format) {
    case 'ratio': return formatRatio(value)
    case 'pct': return formatPercent(Number(value) * 100, 2)
    case 'compact': return formatCompact(value, props.stockCurrency)
    case 'days': return formatDays(value)
    case 'price': return formatPrice(value, props.stockCurrency)
    default: return String(value)
  }
}

function formatAxisValue(value: number, format: FormatType): string {
  switch (format) {
    case 'ratio': return formatRatio(value, 1)
    case 'pct': return formatPercent(Number(value) * 100, 0)
    case 'compact': return formatCompact(value)
    case 'days': return formatDays(value)
    case 'price': return formatCompact(value)
    default: return String(value)
  }
}

const chartOptionsMap = computed(() => {
  const slicedMetrics = sortedMetrics.value.slice(-sliceCount.value)
  const slicedRatios = sortedRatios.value.slice(-sliceCount.value)
  const map = new Map<string, ECOption>()

  for (const m of filteredMetrics.value) {
    const source = m.source === 'metrics' ? slicedMetrics : slicedRatios
    const labels = source.map(d => xLabel(d))
    const values = source.map(d => (d as unknown as Record<string, unknown>)[m.key] as number | null)

    const growthKey = `${m.key}YoyGrowth`
    const growthValues = source.map(d => {
      const v = (d as unknown as Record<string, unknown>)[growthKey] as number | null
      return v != null ? Number((v * 100).toFixed(1)) : null
    })
    const hasGrowthData = growthValues.some(v => v != null)

    const series: ECOption['series'] = hasGrowthData
      ? [
          {
            type: 'bar',
            data: values,
            itemStyle: { color: m.color, borderRadius: [3, 3, 0, 0] },
            barWidth: '60%',
            yAxisIndex: 0,
          },
          {
            type: 'line',
            data: growthValues,
            yAxisIndex: 1,
            symbol: 'circle',
            symbolSize: 4,
            lineStyle: { color: colors.growth, width: 2 },
            itemStyle: { color: colors.growth },
            z: 10,
          },
        ]
      : [
          {
            type: 'bar',
            data: values,
            itemStyle: { color: m.color, borderRadius: [3, 3, 0, 0] },
            barWidth: '60%',
          },
        ]

    const yAxis: ECOption['yAxis'] = hasGrowthData
      ? [
          {
            type: 'value',
            axisLabel: {
              formatter: (v: number) => formatAxisValue(v, m.format),
              fontSize: 10,
              color: axisColor.value,
            },
            splitLine: { lineStyle: { color: splitColor.value } },
          },
          {
            type: 'value',
            position: 'right',
            axisLabel: {
              formatter: (v: number) => `${v > 0 ? '+' : ''}${formatPercent(v, 0)}`,
              fontSize: 10,
              color: colors.growth,
            },
            splitLine: { show: false },
            axisLine: { show: true, lineStyle: { color: colors.growth } },
          },
        ]
      : {
          type: 'value',
          axisLabel: {
            formatter: (v: number) => formatAxisValue(v, m.format),
            fontSize: 10,
            color: axisColor.value,
          },
          splitLine: { lineStyle: { color: splitColor.value } },
        }

    map.set(m.key, {
      grid: { left: 50, right: hasGrowthData ? 55 : 8, top: 8, bottom: 24 },
      tooltip: {
        trigger: 'axis',
        formatter: (params: unknown) => {
          const items = Array.isArray(params) ? params : [params]
          const p0 = items[0] as Record<string, unknown>
          const val = p0.value != null ? formatValue(p0.value as number, m.format) : '--'
          let html = `<div style="font-size:12px"><b>${p0.axisValue}</b><br/>${m.label}: <b>${val}</b>`
          if (items.length > 1) {
            const p1 = items[1] as Record<string, unknown>
            if (p1.value != null) {
              const g = p1.value as number
              html += `<br/><span style="color:${colors.growth}">YoY: <b>${g > 0 ? '+' : ''}${formatPercent(g, 1)}</b></span>`
            }
          }
          html += '</div>'
          return html
        },
      },
      xAxis: {
        type: 'category',
        data: labels,
        axisLabel: { fontSize: 10, color: axisColor.value },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      yAxis,
      series,
      animation: true,
      animationDuration: 400,
    })
  }
  return map
})
</script>
