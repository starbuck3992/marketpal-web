<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <div
    v-else-if="data"
    class="space-y-6 pt-4"
  >
    <!-- Valuation -->
    <MetricsSection
      :title="$t('stockDetail.metrics.valuation')"
      icon="i-lucide-gauge"
    >
      <MetricCell
        label="P/E"
        :value="fmtRatio(data.peRatio)"
      />
      <MetricCell
        label="P/S"
        :value="fmtRatio(data.priceToSalesRatio)"
      />
      <MetricCell
        label="P/B"
        :value="fmtRatio(data.pbRatio)"
      />
      <MetricCell
        label="EV/EBITDA"
        :value="fmtRatio(data.enterpriseValueOverEbitda)"
      />
      <MetricCell
        label="EV/Sales"
        :value="fmtRatio(data.evToSales)"
      />
      <MetricCell
        label="EV/FCF"
        :value="fmtRatio(data.evToFreeCashFlow)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.marketCap')"
        :value="formatCompact(data.marketCap, props.stockCurrency)"
      />
      <MetricCell
        label="Enterprise Value"
        :value="formatCompact(data.enterpriseValue, props.stockCurrency)"
      />
    </MetricsSection>

    <!-- Profitability -->
    <MetricsSection
      :title="$t('stockDetail.metrics.profitability')"
      icon="i-lucide-trending-up"
    >
      <MetricCell
        label="ROE"
        :value="fmtPct(data.roe)"
      />
      <MetricCell
        label="ROIC"
        :value="fmtPct(data.roic)"
      />
      <MetricCell
        label="ROA"
        :value="fmtPct(data.returnOnTangibleAssets)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.incomeQuality')"
        :value="fmtRatio(data.incomeQuality)"
      />
    </MetricsSection>

    <!-- Yield & Payout -->
    <MetricsSection
      :title="$t('stockDetail.metrics.yieldPayout')"
      icon="i-lucide-wallet"
    >
      <MetricCell
        :label="$t('stockDetail.metrics.dividendYield')"
        :value="fmtPct(data.dividendYield)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.earningsYield')"
        :value="fmtPct(data.earningsYield)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.fcfYield')"
        :value="fmtPct(data.freeCashFlowYield)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.payoutRatio')"
        :value="fmtPct(data.payoutRatio)"
      />
    </MetricsSection>

    <!-- Leverage & Liquidity -->
    <MetricsSection
      :title="$t('stockDetail.metrics.leverageLiquidity')"
      icon="i-lucide-scale"
    >
      <MetricCell
        label="Debt/Equity"
        :value="fmtRatio(data.debtToEquity)"
      />
      <MetricCell
        label="Debt/Assets"
        :value="fmtRatio(data.debtToAssets)"
      />
      <MetricCell
        label="Net Debt/EBITDA"
        :value="fmtRatio(data.netDebtToEbitda)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.currentRatio')"
        :value="fmtRatio(data.currentRatio)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.interestCoverage')"
        :value="fmtRatio(data.interestCoverage)"
      />
    </MetricsSection>

    <!-- Efficiency -->
    <MetricsSection
      :title="$t('stockDetail.metrics.efficiency')"
      icon="i-lucide-timer"
    >
      <MetricCell
        label="DSO"
        :value="fmtDays(data.daysSalesOutstanding)"
      />
      <MetricCell
        label="DPO"
        :value="fmtDays(data.daysPayablesOutstanding)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.inventoryDays')"
        :value="fmtDays(data.daysOfInventoryOnHand)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.receivablesTurnover')"
        :value="fmtRatio(data.receivablesTurnover, 1)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.inventoryTurnover')"
        :value="fmtRatio(data.inventoryTurnover, 1)"
      />
    </MetricsSection>

    <!-- Per Share -->
    <MetricsSection
      :title="$t('stockDetail.metrics.perShare')"
      icon="i-lucide-coins"
    >
      <MetricCell
        :label="$t('stockDetail.metrics.revenuePerShare')"
        :value="fmtPrice(data.revenuePerShare)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.bookValuePerShare')"
        :value="fmtPrice(data.bookValuePerShare)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.fcfPerShare')"
        :value="fmtPrice(data.freeCashFlowPerShare)"
      />
      <MetricCell
        :label="$t('stockDetail.metrics.cashPerShare')"
        :value="fmtPrice(data.cashPerShare)"
      />
    </MetricsSection>
  </div>
  <EmptyState
    v-else
    icon="i-lucide-gauge"
  />
</template>

<script setup lang="ts">
const props = defineProps<{ symbol: string, stockCurrency: string }>()
const symbolRef = toRef(props, 'symbol')
const { data, error, status, refresh } = useKeyMetricsData(symbolRef)
const { formatCompact } = useFormatters()

function fmtRatio(v: number | null, decimals = 2) {
  if (v == null) return '--'
  return v.toFixed(decimals)
}
function fmtPct(v: number | null) {
  if (v == null) return '--'
  return (v * 100).toFixed(2) + '%'
}
function fmtDays(v: number | null) {
  if (v == null) return '--'
  return v.toFixed(0) + 'd'
}
function fmtPrice(v: number | null) {
  if (v == null) return '--'
  return '$' + v.toFixed(2)
}
</script>
