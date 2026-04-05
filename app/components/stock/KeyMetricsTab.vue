<template>
  <TabSkeleton v-if="!hasLoaded && (status === 'idle' || status === 'pending')" />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <div
    v-else-if="data"
    class="space-y-4 pt-4"
  >
    <div
      class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
    >
      <ScrollPills>
        <ViewToggle
          v-model="activeCategory"
          :items="categoryItems"
        />
      </ScrollPills>
    </div>

    <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      <div
        v-for="m in renderedMetrics"
        :key="m.key"
        class="bg-elevated rounded-xl p-4"
      >
        <p class="text-xs text-dimmed truncate">
          {{ m.label }}
        </p>
        <p
          class="text-base font-semibold tabular-nums mt-1"
          :class="m.colorClass"
        >
          {{ m.formatted }}
        </p>
      </div>
    </div>
  </div>
  <EmptyState
    v-else
    icon="i-lucide-gauge"
  />
</template>

<script setup lang="ts">
import type { KeyMetricsTtm, RatiosTtm } from '~/types/api-models'

const props = defineProps<{ symbol: string, stockCurrency: string }>()
const symbolRef = toRef(props, 'symbol')
const { data, error, status, refresh } = useLazyAPI<KeyMetricsTtm>(
  () => `/stocks/${symbolRef.value}/key-metrics-ttm`,
  { server: false },
)
const { data: ratios } = useLazyAPI<RatiosTtm>(
  () => `/stocks/${symbolRef.value}/ratios-ttm`,
  { server: false },
)
const hasLoaded = useHasLoaded(status)
const { t } = useI18n()
const { formatCompact, formatRatio, formatPercent, formatDays, formatPrice } = useFormatters()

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
type ColorRule = 'higher-better' | 'lower-better' | 'none'
type Source = 'metrics' | 'ratios'

interface MetricConfig {
  key: keyof KeyMetricsTtm | keyof RatiosTtm
  source: Source
  label: string
  category: CategoryKey
  format: FormatType
  color: ColorRule
  thresholds?: [number, number] // [good, bad] boundaries
}

const metrics: MetricConfig[] = [
  { key: 'priceToEarningsRatio', source: 'ratios', label: 'P/E', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [20, 40] },
  { key: 'priceToEarningsGrowthRatio', source: 'ratios', label: 'PEG', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [1, 2] },
  { key: 'forwardPriceToEarningsGrowthRatio', source: 'ratios', label: 'Forward PEG', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [1, 2] },
  { key: 'priceToBookRatio', source: 'ratios', label: 'P/B', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [3, 6] },
  { key: 'priceToSalesRatio', source: 'ratios', label: 'P/S', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [5, 15] },
  { key: 'priceToFreeCashFlowRatio', source: 'ratios', label: 'P/FCF', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [20, 40] },
  { key: 'priceToOperatingCashFlowRatio', source: 'ratios', label: 'P/OCF', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [15, 30] },
  { key: 'evToEbitda', source: 'metrics', label: 'EV/EBITDA', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [15, 30] },
  { key: 'evToSales', source: 'metrics', label: 'EV/Sales', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [5, 15] },
  { key: 'evToOperatingCashFlow', source: 'metrics', label: 'EV/OCF', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [15, 30] },
  { key: 'evToFreeCashFlow', source: 'metrics', label: 'EV/FCF', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [20, 40] },
  { key: 'enterpriseValueMultiple', source: 'ratios', label: 'EV Multiple', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [15, 30] },
  { key: 'netDebtToEbitda', source: 'metrics', label: 'Net Debt/EBITDA', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [2, 4] },
  { key: 'priceToFairValue', source: 'ratios', label: 'Price/Fair Value', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [1, 1.5] },
  { key: 'debtToMarketCap', source: 'ratios', label: 'Debt/Market Cap', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [0.3, 0.6] },

  { key: 'grossProfitMargin', source: 'ratios', label: 'Gross Margin', category: 'margins', format: 'pct', color: 'higher-better', thresholds: [40, 20] },
  { key: 'operatingProfitMargin', source: 'ratios', label: 'Operating Margin', category: 'margins', format: 'pct', color: 'higher-better', thresholds: [15, 5] },
  { key: 'netProfitMargin', source: 'ratios', label: 'Net Margin', category: 'margins', format: 'pct', color: 'higher-better', thresholds: [10, 3] },
  { key: 'ebitMargin', source: 'ratios', label: 'EBIT Margin', category: 'margins', format: 'pct', color: 'higher-better', thresholds: [15, 5] },
  { key: 'ebitdaMargin', source: 'ratios', label: 'EBITDA Margin', category: 'margins', format: 'pct', color: 'higher-better', thresholds: [20, 8] },
  { key: 'pretaxProfitMargin', source: 'ratios', label: 'Pretax Margin', category: 'margins', format: 'pct', color: 'higher-better', thresholds: [15, 5] },
  { key: 'continuousOperationsProfitMargin', source: 'ratios', label: 'Continuous Ops Margin', category: 'margins', format: 'pct', color: 'higher-better', thresholds: [10, 3] },
  { key: 'bottomLineProfitMargin', source: 'ratios', label: 'Bottom Line Margin', category: 'margins', format: 'pct', color: 'higher-better', thresholds: [10, 3] },

  { key: 'returnOnEquity', source: 'metrics', label: 'ROE', category: 'returns', format: 'pct', color: 'higher-better', thresholds: [15, 5] },
  { key: 'returnOnInvestedCapital', source: 'metrics', label: 'ROIC', category: 'returns', format: 'pct', color: 'higher-better', thresholds: [12, 5] },
  { key: 'returnOnAssets', source: 'metrics', label: 'ROA', category: 'returns', format: 'pct', color: 'higher-better', thresholds: [8, 3] },
  { key: 'operatingReturnOnAssets', source: 'metrics', label: t('stockDetail.metrics.operatingRoa'), category: 'returns', format: 'pct', color: 'higher-better', thresholds: [10, 3] },
  { key: 'returnOnTangibleAssets', source: 'metrics', label: t('stockDetail.metrics.rotangibleAssets'), category: 'returns', format: 'pct', color: 'higher-better', thresholds: [10, 3] },
  { key: 'returnOnCapitalEmployed', source: 'metrics', label: 'ROCE', category: 'returns', format: 'pct', color: 'higher-better', thresholds: [12, 5] },
  { key: 'incomeQuality', source: 'metrics', label: t('stockDetail.metrics.incomeQuality'), category: 'returns', format: 'ratio', color: 'higher-better', thresholds: [1, 0.5] },

  { key: 'earningsYield', source: 'metrics', label: t('stockDetail.metrics.earningsYield'), category: 'yield', format: 'pct', color: 'higher-better', thresholds: [5, 2] },
  { key: 'freeCashFlowYield', source: 'metrics', label: t('stockDetail.metrics.fcfYield'), category: 'yield', format: 'pct', color: 'higher-better', thresholds: [5, 2] },

  { key: 'dividendYield', source: 'ratios', label: 'Dividend Yield', category: 'dividend', format: 'pct', color: 'higher-better', thresholds: [3, 1] },
  { key: 'dividendPayoutRatio', source: 'ratios', label: 'Payout Ratio', category: 'dividend', format: 'pct', color: 'none' },
  { key: 'dividendPerShare', source: 'ratios', label: 'Dividend/Share', category: 'dividend', format: 'price', color: 'none' },
  { key: 'dividendPaidAndCapexCoverageRatio', source: 'ratios', label: 'Div+Capex Coverage', category: 'dividend', format: 'ratio', color: 'higher-better', thresholds: [1.5, 1] },

  { key: 'currentRatio', source: 'metrics', label: t('stockDetail.metrics.currentRatio'), category: 'leverage', format: 'ratio', color: 'higher-better', thresholds: [1.5, 1] },
  { key: 'quickRatio', source: 'ratios', label: 'Quick Ratio', category: 'leverage', format: 'ratio', color: 'higher-better', thresholds: [1, 0.5] },
  { key: 'cashRatio', source: 'ratios', label: 'Cash Ratio', category: 'leverage', format: 'ratio', color: 'higher-better', thresholds: [0.5, 0.2] },
  { key: 'solvencyRatio', source: 'ratios', label: 'Solvency Ratio', category: 'leverage', format: 'ratio', color: 'higher-better', thresholds: [0.2, 0.1] },
  { key: 'debtToEquityRatio', source: 'ratios', label: 'Debt/Equity', category: 'leverage', format: 'ratio', color: 'lower-better', thresholds: [1, 2] },
  { key: 'debtToAssetsRatio', source: 'ratios', label: 'Debt/Assets', category: 'leverage', format: 'ratio', color: 'lower-better', thresholds: [0.4, 0.6] },
  { key: 'debtToCapitalRatio', source: 'ratios', label: 'Debt/Capital', category: 'leverage', format: 'ratio', color: 'lower-better', thresholds: [0.4, 0.6] },
  { key: 'longTermDebtToCapitalRatio', source: 'ratios', label: 'LT Debt/Capital', category: 'leverage', format: 'ratio', color: 'lower-better', thresholds: [0.4, 0.6] },
  { key: 'financialLeverageRatio', source: 'ratios', label: 'Financial Leverage', category: 'leverage', format: 'ratio', color: 'lower-better', thresholds: [2, 4] },
  { key: 'interestCoverageRatio', source: 'ratios', label: 'Interest Coverage', category: 'leverage', format: 'ratio', color: 'higher-better', thresholds: [5, 2] },
  { key: 'debtServiceCoverageRatio', source: 'ratios', label: 'Debt Service Coverage', category: 'leverage', format: 'ratio', color: 'higher-better', thresholds: [1.5, 1] },
  { key: 'effectiveTaxRate', source: 'ratios', label: 'Effective Tax Rate', category: 'leverage', format: 'pct', color: 'none' },
  { key: 'taxBurden', source: 'metrics', label: t('stockDetail.metrics.taxBurden'), category: 'leverage', format: 'pct', color: 'none' },
  { key: 'interestBurden', source: 'metrics', label: t('stockDetail.metrics.interestBurden'), category: 'leverage', format: 'pct', color: 'none' },

  { key: 'assetTurnover', source: 'ratios', label: 'Asset Turnover', category: 'efficiency', format: 'ratio', color: 'higher-better', thresholds: [1, 0.5] },
  { key: 'fixedAssetTurnover', source: 'ratios', label: 'Fixed Asset Turnover', category: 'efficiency', format: 'ratio', color: 'higher-better', thresholds: [2, 1] },
  { key: 'receivablesTurnover', source: 'ratios', label: 'Receivables Turnover', category: 'efficiency', format: 'ratio', color: 'higher-better', thresholds: [8, 4] },
  { key: 'payablesTurnover', source: 'ratios', label: 'Payables Turnover', category: 'efficiency', format: 'ratio', color: 'none' },
  { key: 'inventoryTurnover', source: 'ratios', label: 'Inventory Turnover', category: 'efficiency', format: 'ratio', color: 'higher-better', thresholds: [6, 3] },
  { key: 'workingCapitalTurnoverRatio', source: 'ratios', label: 'Working Capital Turnover', category: 'efficiency', format: 'ratio', color: 'higher-better', thresholds: [4, 2] },
  { key: 'daysOfSalesOutstanding', source: 'metrics', label: 'DSO', category: 'efficiency', format: 'days', color: 'lower-better', thresholds: [40, 80] },
  { key: 'daysOfPayablesOutstanding', source: 'metrics', label: 'DPO', category: 'efficiency', format: 'days', color: 'none' },
  { key: 'daysOfInventoryOutstanding', source: 'metrics', label: t('stockDetail.metrics.inventoryDays'), category: 'efficiency', format: 'days', color: 'lower-better', thresholds: [60, 120] },
  { key: 'operatingCycle', source: 'metrics', label: t('stockDetail.metrics.operatingCycle'), category: 'efficiency', format: 'days', color: 'lower-better', thresholds: [100, 200] },
  { key: 'cashConversionCycle', source: 'metrics', label: t('stockDetail.metrics.cashConversionCycle'), category: 'efficiency', format: 'days', color: 'lower-better', thresholds: [60, 120] },

  { key: 'capexToOperatingCashFlow', source: 'metrics', label: 'Capex/OCF', category: 'ratios', format: 'pct', color: 'lower-better', thresholds: [30, 60] },
  { key: 'capexToRevenue', source: 'metrics', label: 'Capex/Revenue', category: 'ratios', format: 'pct', color: 'lower-better', thresholds: [10, 25] },
  { key: 'capexToDepreciation', source: 'metrics', label: 'Capex/D&A', category: 'ratios', format: 'ratio', color: 'none' },
  { key: 'sgaToRevenue', source: 'metrics', label: 'SGA/Revenue', category: 'ratios', format: 'pct', color: 'lower-better', thresholds: [30, 50] },
  { key: 'rndToRevenue', source: 'metrics', label: 'R&D/Revenue', category: 'ratios', format: 'pct', color: 'none' },
  { key: 'stockBasedCompensationToRevenue', source: 'metrics', label: 'SBC/Revenue', category: 'ratios', format: 'pct', color: 'lower-better', thresholds: [5, 15] },
  { key: 'intangiblesToTotalAssets', source: 'metrics', label: t('stockDetail.metrics.intangiblesToAssets'), category: 'ratios', format: 'pct', color: 'none' },
  { key: 'freeCashFlowToEquity', source: 'metrics', label: 'FCF/Equity', category: 'ratios', format: 'compact', color: 'none' },
  { key: 'freeCashFlowToFirm', source: 'metrics', label: 'FCF/Firm', category: 'ratios', format: 'compact', color: 'none' },
  { key: 'operatingCashFlowRatio', source: 'ratios', label: 'OCF Ratio', category: 'ratios', format: 'ratio', color: 'higher-better', thresholds: [1, 0.5] },
  { key: 'operatingCashFlowSalesRatio', source: 'ratios', label: 'OCF/Sales', category: 'ratios', format: 'ratio', color: 'higher-better', thresholds: [0.15, 0.05] },
  { key: 'freeCashFlowOperatingCashFlowRatio', source: 'ratios', label: 'FCF/OCF', category: 'ratios', format: 'ratio', color: 'higher-better', thresholds: [0.7, 0.3] },
  { key: 'capitalExpenditureCoverageRatio', source: 'ratios', label: 'Capex Coverage', category: 'ratios', format: 'ratio', color: 'higher-better', thresholds: [2, 1] },
  { key: 'operatingCashFlowCoverageRatio', source: 'ratios', label: 'OCF Coverage', category: 'ratios', format: 'ratio', color: 'higher-better', thresholds: [1, 0.5] },
  { key: 'shortTermOperatingCashFlowCoverageRatio', source: 'ratios', label: 'ST OCF Coverage', category: 'ratios', format: 'ratio', color: 'higher-better', thresholds: [1, 0.5] },
  { key: 'netIncomePerEbt', source: 'ratios', label: 'NI/EBT', category: 'ratios', format: 'ratio', color: 'none' },
  { key: 'ebtPerEbit', source: 'ratios', label: 'EBT/EBIT', category: 'ratios', format: 'ratio', color: 'none' },

  { key: 'revenuePerShare', source: 'ratios', label: 'Revenue/Share', category: 'perShare', format: 'price', color: 'none' },
  { key: 'netIncomePerShare', source: 'ratios', label: 'EPS', category: 'perShare', format: 'price', color: 'none' },
  { key: 'bookValuePerShare', source: 'ratios', label: 'Book Value/Share', category: 'perShare', format: 'price', color: 'none' },
  { key: 'tangibleBookValuePerShare', source: 'ratios', label: 'Tangible BV/Share', category: 'perShare', format: 'price', color: 'none' },
  { key: 'shareholdersEquityPerShare', source: 'ratios', label: 'Equity/Share', category: 'perShare', format: 'price', color: 'none' },
  { key: 'cashPerShare', source: 'ratios', label: 'Cash/Share', category: 'perShare', format: 'price', color: 'none' },
  { key: 'operatingCashFlowPerShare', source: 'ratios', label: 'OCF/Share', category: 'perShare', format: 'price', color: 'none' },
  { key: 'freeCashFlowPerShare', source: 'ratios', label: 'FCF/Share', category: 'perShare', format: 'price', color: 'none' },
  { key: 'capexPerShare', source: 'ratios', label: 'Capex/Share', category: 'perShare', format: 'price', color: 'none' },
  { key: 'interestDebtPerShare', source: 'ratios', label: 'Interest Debt/Share', category: 'perShare', format: 'price', color: 'none' },

  { key: 'marketCap', source: 'metrics', label: t('stockDetail.metrics.marketCap'), category: 'absolute', format: 'compact', color: 'none' },
  { key: 'enterpriseValue', source: 'metrics', label: 'Enterprise Value', category: 'absolute', format: 'compact', color: 'none' },
  { key: 'workingCapital', source: 'metrics', label: t('stockDetail.metrics.workingCapital'), category: 'absolute', format: 'compact', color: 'none' },
  { key: 'investedCapital', source: 'metrics', label: t('stockDetail.metrics.investedCapital'), category: 'absolute', format: 'compact', color: 'none' },
  { key: 'tangibleAssetValue', source: 'metrics', label: t('stockDetail.metrics.tangibleAssetValue'), category: 'absolute', format: 'compact', color: 'none' },
  { key: 'netCurrentAssetValue', source: 'metrics', label: t('stockDetail.metrics.ncav'), category: 'absolute', format: 'compact', color: 'none' },
  { key: 'grahamNumber', source: 'metrics', label: 'Graham Number', category: 'absolute', format: 'compact', color: 'none' },
  { key: 'grahamNetNet', source: 'metrics', label: 'Graham Net-Net', category: 'absolute', format: 'compact', color: 'none' },
]

const renderedMetrics = computed(() => {
  const d = data.value
  const r = ratios.value
  const filtered = activeCategory.value === 'all'
    ? metrics
    : metrics.filter(m => m.category === activeCategory.value)

  return filtered.map((m) => {
    const src = m.source === 'ratios' ? r : d
    const v = (src?.[m.key as keyof typeof src] ?? null) as number | null

    let formatted: string
    if (v == null) {
      formatted = '--'
    } else {
      switch (m.format) {
        case 'ratio': formatted = formatRatio(v); break
        case 'pct': formatted = formatPercent(Number(v) * 100, 2); break
        case 'compact': formatted = formatCompact(v, props.stockCurrency); break
        case 'days': formatted = formatDays(v); break
        case 'price': formatted = formatPrice(v, props.stockCurrency); break
        default: formatted = String(v)
      }
    }

    let colorClass: string
    if (m.color === 'none' || !m.thresholds) {
      colorClass = v == null ? 'text-muted' : 'text-highlighted'
    } else if (v == null) {
      colorClass = 'text-muted'
    } else {
      const raw = m.format === 'pct' ? Number(v) * 100 : Number(v)
      const [good, bad] = m.thresholds
      if (m.color === 'higher-better') {
        colorClass = raw >= good ? 'text-success-600 dark:text-success-400'
          : raw <= bad ? 'text-error-600 dark:text-error-400'
            : 'text-highlighted'
      } else {
        colorClass = raw <= good ? 'text-success-600 dark:text-success-400'
          : raw >= bad ? 'text-error-600 dark:text-error-400'
            : 'text-highlighted'
      }
    }

    return { key: m.key, label: m.label, formatted, colorClass }
  })
})
</script>
