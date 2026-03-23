<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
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
        v-for="m in filteredMetrics"
        :key="m.key"
        class="bg-elevated rounded-xl p-4"
      >
        <p class="text-xs text-dimmed truncate">
          {{ m.label }}
        </p>
        <p
          class="text-base font-semibold tabular-nums mt-1"
          :class="valueColorClass(m)"
        >
          {{ formatValue(m) }}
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
const { t } = useI18n()
const { formatCompact, formatPrice, formatRatio, formatPercent, formatDays } = useFormatters()

const activeCategory = ref('valuation')

const categoryItems = [
  { label: t('stockDetail.metrics.valuation'), value: 'valuation' },
  { label: t('stockDetail.metrics.profitability'), value: 'profitability' },
  { label: t('stockDetail.metrics.yieldPayout'), value: 'yield' },
  { label: t('stockDetail.metrics.leverageLiquidity'), value: 'leverage' },
  { label: t('stockDetail.metrics.efficiency'), value: 'efficiency' },
  { label: t('stockDetail.metrics.perShare'), value: 'perShare' },
  { label: t('stockDetail.metrics.all'), value: 'all' },
]

type CategoryKey
  = | 'valuation'
    | 'profitability'
    | 'yield'
    | 'leverage'
    | 'efficiency'
    | 'perShare'
    | 'all'
type FormatType = 'ratio' | 'pct' | 'compact' | 'days' | 'price'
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
  {
    key: 'peRatio',
    label: 'P/E',
    category: 'valuation',
    format: 'ratio',
    color: 'lower-better',
    thresholds: [20, 40],
  },
  {
    key: 'priceToSalesRatio',
    label: 'P/S',
    category: 'valuation',
    format: 'ratio',
    color: 'lower-better',
    thresholds: [5, 15],
  },
  {
    key: 'pbRatio',
    label: 'P/B',
    category: 'valuation',
    format: 'ratio',
    color: 'lower-better',
    thresholds: [3, 8],
  },
  {
    key: 'enterpriseValueOverEbitda',
    label: 'EV/EBITDA',
    category: 'valuation',
    format: 'ratio',
    color: 'lower-better',
    thresholds: [15, 30],
  },
  {
    key: 'evToSales',
    label: 'EV/Sales',
    category: 'valuation',
    format: 'ratio',
    color: 'lower-better',
    thresholds: [5, 15],
  },
  {
    key: 'evToFreeCashFlow',
    label: 'EV/FCF',
    category: 'valuation',
    format: 'ratio',
    color: 'lower-better',
    thresholds: [20, 40],
  },
  {
    key: 'marketCap',
    label: t('stockDetail.metrics.marketCap'),
    category: 'valuation',
    format: 'compact',
    color: 'none',
  },
  {
    key: 'enterpriseValue',
    label: 'Enterprise Value',
    category: 'valuation',
    format: 'compact',
    color: 'none',
  },

  {
    key: 'roe',
    label: 'ROE',
    category: 'profitability',
    format: 'pct',
    color: 'higher-better',
    thresholds: [15, 5],
  },
  {
    key: 'roic',
    label: 'ROIC',
    category: 'profitability',
    format: 'pct',
    color: 'higher-better',
    thresholds: [12, 5],
  },
  {
    key: 'returnOnTangibleAssets',
    label: 'ROA',
    category: 'profitability',
    format: 'pct',
    color: 'higher-better',
    thresholds: [10, 3],
  },
  {
    key: 'incomeQuality',
    label: t('stockDetail.metrics.incomeQuality'),
    category: 'profitability',
    format: 'ratio',
    color: 'higher-better',
    thresholds: [1, 0.5],
  },

  {
    key: 'dividendYield',
    label: t('stockDetail.metrics.dividendYield'),
    category: 'yield',
    format: 'pct',
    color: 'higher-better',
    thresholds: [3, 1],
  },
  {
    key: 'earningsYield',
    label: t('stockDetail.metrics.earningsYield'),
    category: 'yield',
    format: 'pct',
    color: 'higher-better',
    thresholds: [5, 2],
  },
  {
    key: 'freeCashFlowYield',
    label: t('stockDetail.metrics.fcfYield'),
    category: 'yield',
    format: 'pct',
    color: 'higher-better',
    thresholds: [5, 2],
  },
  {
    key: 'payoutRatio',
    label: t('stockDetail.metrics.payoutRatio'),
    category: 'yield',
    format: 'pct',
    color: 'lower-better',
    thresholds: [60, 90],
  },

  {
    key: 'debtToEquity',
    label: 'Debt/Equity',
    category: 'leverage',
    format: 'ratio',
    color: 'lower-better',
    thresholds: [1, 2.5],
  },
  {
    key: 'debtToAssets',
    label: 'Debt/Assets',
    category: 'leverage',
    format: 'ratio',
    color: 'lower-better',
    thresholds: [0.4, 0.7],
  },
  {
    key: 'netDebtToEbitda',
    label: 'Net Debt/EBITDA',
    category: 'leverage',
    format: 'ratio',
    color: 'lower-better',
    thresholds: [2, 4],
  },
  {
    key: 'currentRatio',
    label: t('stockDetail.metrics.currentRatio'),
    category: 'leverage',
    format: 'ratio',
    color: 'higher-better',
    thresholds: [1.5, 1],
  },
  {
    key: 'interestCoverage',
    label: t('stockDetail.metrics.interestCoverage'),
    category: 'leverage',
    format: 'ratio',
    color: 'higher-better',
    thresholds: [5, 2],
  },

  {
    key: 'daysSalesOutstanding',
    label: 'DSO',
    category: 'efficiency',
    format: 'days',
    color: 'lower-better',
    thresholds: [40, 80],
  },
  {
    key: 'daysPayablesOutstanding',
    label: 'DPO',
    category: 'efficiency',
    format: 'days',
    color: 'none',
  },
  {
    key: 'daysOfInventoryOnHand',
    label: t('stockDetail.metrics.inventoryDays'),
    category: 'efficiency',
    format: 'days',
    color: 'lower-better',
    thresholds: [60, 120],
  },
  {
    key: 'receivablesTurnover',
    label: t('stockDetail.metrics.receivablesTurnover'),
    category: 'efficiency',
    format: 'ratio',
    color: 'higher-better',
    thresholds: [8, 4],
  },
  {
    key: 'inventoryTurnover',
    label: t('stockDetail.metrics.inventoryTurnover'),
    category: 'efficiency',
    format: 'ratio',
    color: 'higher-better',
    thresholds: [6, 3],
  },

  {
    key: 'revenuePerShare',
    label: t('stockDetail.metrics.revenuePerShare'),
    category: 'perShare',
    format: 'price',
    color: 'none',
  },
  {
    key: 'bookValuePerShare',
    label: t('stockDetail.metrics.bookValuePerShare'),
    category: 'perShare',
    format: 'price',
    color: 'none',
  },
  {
    key: 'freeCashFlowPerShare',
    label: t('stockDetail.metrics.fcfPerShare'),
    category: 'perShare',
    format: 'price',
    color: 'none',
  },
  {
    key: 'cashPerShare',
    label: t('stockDetail.metrics.cashPerShare'),
    category: 'perShare',
    format: 'price',
    color: 'none',
  },
]

const filteredMetrics = computed(() =>
  activeCategory.value === 'all'
    ? metrics
    : metrics.filter(m => m.category === activeCategory.value),
)

function formatValue(m: MetricConfig): string {
  const v = data.value?.[m.key] as number | null
  if (v == null) return '--'
  switch (m.format) {
    case 'ratio':
      return formatRatio(v)
    case 'pct':
      return formatPercent(Number(v) * 100, 2)
    case 'compact':
      return formatCompact(v, props.stockCurrency)
    case 'days':
      return formatDays(v)
    case 'price':
      return formatPrice(v, props.stockCurrency)
    default:
      return String(v)
  }
}

function valueColorClass(m: MetricConfig): string {
  if (m.color === 'none' || !m.thresholds) return 'text-highlighted'
  const v = data.value?.[m.key] as number | null
  if (v == null) return 'text-muted'

  const raw = m.format === 'pct' ? Number(v) * 100 : Number(v)
  const [good, bad] = m.thresholds

  if (m.color === 'higher-better') {
    if (raw >= good) return 'text-success-600 dark:text-success-400'
    if (raw <= bad) return 'text-error-600 dark:text-error-400'
  } else {
    if (raw <= good) return 'text-success-600 dark:text-success-400'
    if (raw >= bad) return 'text-error-600 dark:text-error-400'
  }
  return 'text-highlighted'
}
</script>
