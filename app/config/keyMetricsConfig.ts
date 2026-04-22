import type { KeyMetrics, Ratios } from '~/types/api-models'

export type CategoryKey =
  | 'valuation'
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

export type FormatType = 'ratio' | 'pct' | 'compact' | 'days' | 'price'
export type Source = 'metrics' | 'ratios'

export interface MetricConfig {
  key: keyof KeyMetrics | keyof Ratios
  source: Source
  label: string
  category: CategoryKey
  format: FormatType
  color: string
}

export function createMetricConfigs(colors: Record<string, string>): MetricConfig[] {
  return [
    // ========== VALUATION ==========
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

    // ========== MARGINS ==========
    { key: 'grossProfitMargin', source: 'ratios', label: 'Gross Margin', category: 'margins', format: 'pct', color: colors.primary },
    { key: 'operatingProfitMargin', source: 'ratios', label: 'Operating Margin', category: 'margins', format: 'pct', color: colors.secondary },
    { key: 'netProfitMargin', source: 'ratios', label: 'Net Margin', category: 'margins', format: 'pct', color: colors.tertiary },
    { key: 'ebitMargin', source: 'ratios', label: 'EBIT Margin', category: 'margins', format: 'pct', color: colors.neutral },
    { key: 'ebitdaMargin', source: 'ratios', label: 'EBITDA Margin', category: 'margins', format: 'pct', color: colors.primaryLight },
    { key: 'pretaxProfitMargin', source: 'ratios', label: 'Pretax Margin', category: 'margins', format: 'pct', color: colors.negative },
    { key: 'continuousOperationsProfitMargin', source: 'ratios', label: 'Continuous Ops Margin', category: 'margins', format: 'pct', color: colors.primary },
    { key: 'bottomLineProfitMargin', source: 'ratios', label: 'Bottom Line Margin', category: 'margins', format: 'pct', color: colors.secondary },

    // ========== RETURNS ==========
    { key: 'returnOnEquity', source: 'metrics', label: 'ROE', category: 'returns', format: 'pct', color: colors.primary },
    { key: 'returnOnInvestedCapital', source: 'metrics', label: 'ROIC', category: 'returns', format: 'pct', color: colors.secondary },
    { key: 'returnOnAssets', source: 'metrics', label: 'ROA', category: 'returns', format: 'pct', color: colors.tertiary },
    { key: 'operatingReturnOnAssets', source: 'metrics', label: 'Operating ROA', category: 'returns', format: 'pct', color: colors.neutral },
    { key: 'returnOnTangibleAssets', source: 'metrics', label: 'Return on Tangible Assets', category: 'returns', format: 'pct', color: colors.primaryLight },
    { key: 'returnOnCapitalEmployed', source: 'metrics', label: 'ROCE', category: 'returns', format: 'pct', color: colors.negative },
    { key: 'incomeQuality', source: 'metrics', label: 'Income Quality', category: 'returns', format: 'ratio', color: colors.primary },

    // ========== YIELDS ==========
    { key: 'earningsYield', source: 'metrics', label: 'Earnings Yield', category: 'yield', format: 'pct', color: colors.primary },
    { key: 'freeCashFlowYield', source: 'metrics', label: 'FCF Yield', category: 'yield', format: 'pct', color: colors.secondary },

    // ========== DIVIDEND ==========
    { key: 'dividendYield', source: 'ratios', label: 'Dividend Yield', category: 'dividend', format: 'pct', color: colors.primary },
    { key: 'dividendPayoutRatio', source: 'ratios', label: 'Payout Ratio', category: 'dividend', format: 'pct', color: colors.secondary },
    { key: 'dividendPaidAndCapexCoverageRatio', source: 'ratios', label: 'Div+Capex Coverage', category: 'dividend', format: 'ratio', color: colors.tertiary },

    // ========== LEVERAGE ==========
    { key: 'currentRatio', source: 'metrics', label: 'Current Ratio', category: 'leverage', format: 'ratio', color: colors.primary },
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
    { key: 'taxBurden', source: 'metrics', label: 'Tax Burden', category: 'leverage', format: 'pct', color: colors.primary },
    { key: 'interestBurden', source: 'metrics', label: 'Interest Burden', category: 'leverage', format: 'pct', color: colors.secondary },

    // ========== EFFICIENCY ==========
    { key: 'assetTurnover', source: 'ratios', label: 'Asset Turnover', category: 'efficiency', format: 'ratio', color: colors.primary },
    { key: 'fixedAssetTurnover', source: 'ratios', label: 'Fixed Asset Turnover', category: 'efficiency', format: 'ratio', color: colors.secondary },
    { key: 'receivablesTurnover', source: 'ratios', label: 'Receivables Turnover', category: 'efficiency', format: 'ratio', color: colors.tertiary },
    { key: 'payablesTurnover', source: 'ratios', label: 'Payables Turnover', category: 'efficiency', format: 'ratio', color: colors.neutral },
    { key: 'inventoryTurnover', source: 'ratios', label: 'Inventory Turnover', category: 'efficiency', format: 'ratio', color: colors.primaryLight },
    { key: 'workingCapitalTurnoverRatio', source: 'ratios', label: 'Working Capital Turnover', category: 'efficiency', format: 'ratio', color: colors.negative },
    { key: 'daysOfSalesOutstanding', source: 'metrics', label: 'DSO', category: 'efficiency', format: 'days', color: colors.primary },
    { key: 'daysOfPayablesOutstanding', source: 'metrics', label: 'DPO', category: 'efficiency', format: 'days', color: colors.secondary },
    { key: 'daysOfInventoryOutstanding', source: 'metrics', label: 'Inventory Days', category: 'efficiency', format: 'days', color: colors.tertiary },
    { key: 'operatingCycle', source: 'metrics', label: 'Operating Cycle', category: 'efficiency', format: 'days', color: colors.neutral },
    { key: 'cashConversionCycle', source: 'metrics', label: 'Cash Conversion Cycle', category: 'efficiency', format: 'days', color: colors.primaryLight },

    // ========== RATIOS ==========
    { key: 'capexToOperatingCashFlow', source: 'metrics', label: 'Capex/OCF', category: 'ratios', format: 'pct', color: colors.primary },
    { key: 'capexToRevenue', source: 'metrics', label: 'Capex/Revenue', category: 'ratios', format: 'pct', color: colors.secondary },
    { key: 'capexToDepreciation', source: 'metrics', label: 'Capex/D&A', category: 'ratios', format: 'ratio', color: colors.tertiary },
    { key: 'sgaToRevenue', source: 'metrics', label: 'SGA/Revenue', category: 'ratios', format: 'pct', color: colors.neutral },
    { key: 'rndToRevenue', source: 'metrics', label: 'R&D/Revenue', category: 'ratios', format: 'pct', color: colors.primaryLight },
    { key: 'stockBasedCompensationToRevenue', source: 'metrics', label: 'SBC/Revenue', category: 'ratios', format: 'pct', color: colors.negative },
    { key: 'intangiblesToTotalAssets', source: 'metrics', label: 'Intangibles/Assets', category: 'ratios', format: 'pct', color: colors.primary },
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

    // ========== PER-SHARE ==========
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

    // ========== ABSOLUTE VALUE ==========
    { key: 'marketCap', source: 'metrics', label: 'Market Cap', category: 'absolute', format: 'compact', color: colors.primary },
    { key: 'enterpriseValue', source: 'metrics', label: 'Enterprise Value', category: 'absolute', format: 'compact', color: colors.secondary },
    { key: 'workingCapital', source: 'metrics', label: 'Working Capital', category: 'absolute', format: 'compact', color: colors.tertiary },
    { key: 'investedCapital', source: 'metrics', label: 'Invested Capital', category: 'absolute', format: 'compact', color: colors.neutral },
    { key: 'tangibleAssetValue', source: 'metrics', label: 'Tangible Asset Value', category: 'absolute', format: 'compact', color: colors.primaryLight },
    { key: 'netCurrentAssetValue', source: 'metrics', label: 'NCAV', category: 'absolute', format: 'compact', color: colors.negative },
    { key: 'grahamNumber', source: 'metrics', label: 'Graham Number', category: 'absolute', format: 'compact', color: colors.primary },
    { key: 'grahamNetNet', source: 'metrics', label: 'Graham Net-Net', category: 'absolute', format: 'compact', color: colors.secondary },
  ]
}

export const CATEGORY_ITEMS_I18N_KEYS = [
  { labelKey: 'stockDetail.metrics.valuation', value: 'valuation' },
  { labelKey: 'stockDetail.metrics.margins', value: 'margins' },
  { labelKey: 'stockDetail.metrics.returns', value: 'returns' },
  { labelKey: 'stockDetail.metrics.yields', value: 'yield' },
  { labelKey: 'stockDetail.metrics.dividend', value: 'dividend' },
  { labelKey: 'stockDetail.metrics.leverage', value: 'leverage' },
  { labelKey: 'stockDetail.metrics.efficiency', value: 'efficiency' },
  { labelKey: 'stockDetail.metrics.ratios', value: 'ratios' },
  { labelKey: 'stockDetail.metrics.perShare', value: 'perShare' },
  { labelKey: 'stockDetail.metrics.absoluteValue', value: 'absolute' },
  { labelKey: 'stockDetail.metrics.all', value: 'all' },
] as const
