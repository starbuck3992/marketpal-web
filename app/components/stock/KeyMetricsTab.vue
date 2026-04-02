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
import type { KeyMetricsTtm } from '~/types/api-models'

const props = defineProps<{ symbol: string, stockCurrency: string }>()
const symbolRef = toRef(props, 'symbol')
const { data, error, status, refresh } = useKeyMetricsData(symbolRef)
const hasLoaded = useHasLoaded(status)
const { t } = useI18n()
const { formatCompact, formatRatio, formatPercent, formatDays } = useFormatters()

const activeCategory = ref('valuation')

const categoryItems = [
  { label: t('stockDetail.metrics.valuation'), value: 'valuation' },
  { label: t('stockDetail.metrics.returns'), value: 'returns' },
  { label: t('stockDetail.metrics.yields'), value: 'yield' },
  { label: t('stockDetail.metrics.leverage'), value: 'leverage' },
  { label: t('stockDetail.metrics.efficiency'), value: 'efficiency' },
  { label: t('stockDetail.metrics.ratios'), value: 'ratios' },
  { label: t('stockDetail.metrics.absoluteValue'), value: 'absolute' },
  { label: t('stockDetail.metrics.all'), value: 'all' },
]

type CategoryKey
  = | 'valuation'
    | 'returns'
    | 'yield'
    | 'leverage'
    | 'efficiency'
    | 'ratios'
    | 'absolute'
    | 'all'
type FormatType = 'ratio' | 'pct' | 'compact' | 'days'
type ColorRule = 'higher-better' | 'lower-better' | 'none'

interface MetricConfig {
  key: keyof KeyMetricsTtm
  label: string
  category: CategoryKey
  format: FormatType
  color: ColorRule
  thresholds?: [number, number] // [good, bad] boundaries
}

const metrics: MetricConfig[] = [
  { key: 'evToEbitda', label: 'EV/EBITDA', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [15, 30] },
  { key: 'evToSales', label: 'EV/Sales', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [5, 15] },
  { key: 'evToOperatingCashFlow', label: 'EV/OCF', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [15, 30] },
  { key: 'evToFreeCashFlow', label: 'EV/FCF', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [20, 40] },
  { key: 'netDebtToEbitda', label: 'Net Debt/EBITDA', category: 'valuation', format: 'ratio', color: 'lower-better', thresholds: [2, 4] },

  { key: 'returnOnEquity', label: 'ROE', category: 'returns', format: 'pct', color: 'higher-better', thresholds: [15, 5] },
  { key: 'returnOnInvestedCapital', label: 'ROIC', category: 'returns', format: 'pct', color: 'higher-better', thresholds: [12, 5] },
  { key: 'returnOnAssets', label: 'ROA', category: 'returns', format: 'pct', color: 'higher-better', thresholds: [8, 3] },
  { key: 'operatingReturnOnAssets', label: t('stockDetail.metrics.operatingRoa'), category: 'returns', format: 'pct', color: 'higher-better', thresholds: [10, 3] },
  { key: 'returnOnTangibleAssets', label: t('stockDetail.metrics.rotangibleAssets'), category: 'returns', format: 'pct', color: 'higher-better', thresholds: [10, 3] },
  { key: 'returnOnCapitalEmployed', label: 'ROCE', category: 'returns', format: 'pct', color: 'higher-better', thresholds: [12, 5] },
  { key: 'incomeQuality', label: t('stockDetail.metrics.incomeQuality'), category: 'returns', format: 'ratio', color: 'higher-better', thresholds: [1, 0.5] },

  { key: 'earningsYield', label: t('stockDetail.metrics.earningsYield'), category: 'yield', format: 'pct', color: 'higher-better', thresholds: [5, 2] },
  { key: 'freeCashFlowYield', label: t('stockDetail.metrics.fcfYield'), category: 'yield', format: 'pct', color: 'higher-better', thresholds: [5, 2] },

  { key: 'currentRatio', label: t('stockDetail.metrics.currentRatio'), category: 'leverage', format: 'ratio', color: 'higher-better', thresholds: [1.5, 1] },
  { key: 'taxBurden', label: t('stockDetail.metrics.taxBurden'), category: 'leverage', format: 'pct', color: 'none' },
  { key: 'interestBurden', label: t('stockDetail.metrics.interestBurden'), category: 'leverage', format: 'pct', color: 'none' },

  { key: 'daysOfSalesOutstanding', label: 'DSO', category: 'efficiency', format: 'days', color: 'lower-better', thresholds: [40, 80] },
  { key: 'daysOfPayablesOutstanding', label: 'DPO', category: 'efficiency', format: 'days', color: 'none' },
  { key: 'daysOfInventoryOutstanding', label: t('stockDetail.metrics.inventoryDays'), category: 'efficiency', format: 'days', color: 'lower-better', thresholds: [60, 120] },
  { key: 'operatingCycle', label: t('stockDetail.metrics.operatingCycle'), category: 'efficiency', format: 'days', color: 'lower-better', thresholds: [100, 200] },
  { key: 'cashConversionCycle', label: t('stockDetail.metrics.cashConversionCycle'), category: 'efficiency', format: 'days', color: 'lower-better', thresholds: [60, 120] },

  { key: 'capexToOperatingCashFlow', label: 'Capex/OCF', category: 'ratios', format: 'pct', color: 'lower-better', thresholds: [30, 60] },
  { key: 'capexToRevenue', label: 'Capex/Revenue', category: 'ratios', format: 'pct', color: 'lower-better', thresholds: [10, 25] },
  { key: 'capexToDepreciation', label: 'Capex/D&A', category: 'ratios', format: 'ratio', color: 'none' },
  { key: 'sgaToRevenue', label: 'SGA/Revenue', category: 'ratios', format: 'pct', color: 'lower-better', thresholds: [30, 50] },
  { key: 'rndToRevenue', label: 'R&D/Revenue', category: 'ratios', format: 'pct', color: 'none' },
  { key: 'stockBasedCompensationToRevenue', label: 'SBC/Revenue', category: 'ratios', format: 'pct', color: 'lower-better', thresholds: [5, 15] },
  { key: 'intangiblesToTotalAssets', label: t('stockDetail.metrics.intangiblesToAssets'), category: 'ratios', format: 'pct', color: 'none' },
  { key: 'freeCashFlowToEquity', label: 'FCF/Equity', category: 'ratios', format: 'compact', color: 'none' },
  { key: 'freeCashFlowToFirm', label: 'FCF/Firm', category: 'ratios', format: 'compact', color: 'none' },

  { key: 'marketCap', label: t('stockDetail.metrics.marketCap'), category: 'absolute', format: 'compact', color: 'none' },
  { key: 'enterpriseValue', label: 'Enterprise Value', category: 'absolute', format: 'compact', color: 'none' },
  { key: 'workingCapital', label: t('stockDetail.metrics.workingCapital'), category: 'absolute', format: 'compact', color: 'none' },
  { key: 'investedCapital', label: t('stockDetail.metrics.investedCapital'), category: 'absolute', format: 'compact', color: 'none' },
  { key: 'tangibleAssetValue', label: t('stockDetail.metrics.tangibleAssetValue'), category: 'absolute', format: 'compact', color: 'none' },
  { key: 'netCurrentAssetValue', label: t('stockDetail.metrics.ncav'), category: 'absolute', format: 'compact', color: 'none' },
  { key: 'grahamNumber', label: 'Graham Number', category: 'absolute', format: 'compact', color: 'none' },
  { key: 'grahamNetNet', label: 'Graham Net-Net', category: 'absolute', format: 'compact', color: 'none' },
]

const renderedMetrics = computed(() => {
  const d = data.value
  const filtered = activeCategory.value === 'all'
    ? metrics
    : metrics.filter(m => m.category === activeCategory.value)

  return filtered.map((m) => {
    const v = d?.[m.key] as number | null

    let formatted: string
    if (v == null) {
      formatted = '--'
    } else {
      switch (m.format) {
        case 'ratio': formatted = formatRatio(v); break
        case 'pct': formatted = formatPercent(Number(v) * 100, 2); break
        case 'compact': formatted = formatCompact(v, props.stockCurrency); break
        case 'days': formatted = formatDays(v); break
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
