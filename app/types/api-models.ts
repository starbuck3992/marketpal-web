// GET /stocks/search?query={query}
// Returns [] when query length < 2
export interface StockSearchResult {
  id: string
  ticker: string
  name: string
  logoUrl: string | null
  exchange: string
  sector: string
}

// GET /stocks/{ticker}
export interface StockDetail {
  id: string
  ticker: string
  name: string
  exchange: string
  exchangeFullName: string
  currency: string
  sector: string
  industry: string
  country: string
  cik: string | null
  isin: string | null
  cusip: string | null
  logoUrl: string | null
  isEtf: boolean
  isAdr: boolean
  isFund: boolean
  isActive: boolean
  price: number | null
  change: number | null
  changePct: number | null
  marketCap: number | null
  description: string | null
  descriptionCs: string | null
  ceo: string | null
  website: string | null
  employees: number | null
}

// GET /stocks/{ticker}/income-statements?period={period}&fiscalYearFrom={year}&properties[]={field}
// period: Q1 | Q2 | Q3 | Q4 | FY | quarter
// fiscalYearFrom: optional, defaults to 2022
export interface IncomeStatement {
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string
  revenue: number | null
  costOfRevenue: number | null
  grossProfit: number | null
  researchAndDevelopmentExpenses: number | null
  generalAndAdministrativeExpenses: number | null
  sellingAndMarketingExpenses: number | null
  sellingGeneralAndAdministrativeExpenses: number | null
  otherExpenses: number | null
  operatingExpenses: number | null
  costAndExpenses: number | null
  netInterestIncome: number | null
  interestIncome: number | null
  interestExpense: number | null
  depreciationAndAmortization: number | null
  ebitda: number | null
  ebit: number | null
  nonOperatingIncomeExcludingInterest: number | null
  operatingIncome: number | null
  totalOtherIncomeExpensesNet: number | null
  incomeBeforeTax: number | null
  incomeTaxExpense: number | null
  netIncomeFromContinuingOperations: number | null
  netIncomeFromDiscontinuedOperations: number | null
  otherAdjustmentsToNetIncome: number | null
  netIncome: number | null
  netIncomeDeductions: number | null
  bottomLineNetIncome: number | null
  eps: number | null
  epsDiluted: number | null
  weightedAverageShsOut: number | null
  weightedAverageShsOutDil: number | null
  // YoY growth
  revenueYoyGrowth: number | null
  costOfRevenueYoyGrowth: number | null
  grossProfitYoyGrowth: number | null
  researchAndDevelopmentExpensesYoyGrowth: number | null
  generalAndAdministrativeExpensesYoyGrowth: number | null
  sellingAndMarketingExpensesYoyGrowth: number | null
  sellingGeneralAndAdministrativeExpensesYoyGrowth: number | null
  otherExpensesYoyGrowth: number | null
  operatingExpensesYoyGrowth: number | null
  costAndExpensesYoyGrowth: number | null
  netInterestIncomeYoyGrowth: number | null
  interestIncomeYoyGrowth: number | null
  interestExpenseYoyGrowth: number | null
  depreciationAndAmortizationYoyGrowth: number | null
  ebitdaYoyGrowth: number | null
  ebitYoyGrowth: number | null
  nonOperatingIncomeExcludingInterestYoyGrowth: number | null
  operatingIncomeYoyGrowth: number | null
  totalOtherIncomeExpensesNetYoyGrowth: number | null
  incomeBeforeTaxYoyGrowth: number | null
  incomeTaxExpenseYoyGrowth: number | null
  netIncomeFromContinuingOperationsYoyGrowth: number | null
  netIncomeFromDiscontinuedOperationsYoyGrowth: number | null
  otherAdjustmentsToNetIncomeYoyGrowth: number | null
  netIncomeYoyGrowth: number | null
  netIncomeDeductionsYoyGrowth: number | null
  bottomLineNetIncomeYoyGrowth: number | null
  epsYoyGrowth: number | null
  epsDilutedYoyGrowth: number | null
  weightedAverageShsOutYoyGrowth: number | null
  weightedAverageShsOutDilYoyGrowth: number | null
}

// GET /stocks/{ticker}/balance-sheets?period={period}&fiscalYearFrom={year}&properties[]={field}
// period: Q1 | Q2 | Q3 | Q4 | FY | quarter
// fiscalYearFrom: optional, defaults to 2022
export interface BalanceSheet {
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string
  cashAndCashEquivalents: number | null
  shortTermInvestments: number | null
  cashAndShortTermInvestments: number | null
  netReceivables: number | null
  accountsReceivables: number | null
  otherReceivables: number | null
  inventory: number | null
  prepaids: number | null
  otherCurrentAssets: number | null
  totalCurrentAssets: number | null
  propertyPlantEquipmentNet: number | null
  goodwill: number | null
  intangibleAssets: number | null
  goodwillAndIntangibleAssets: number | null
  longTermInvestments: number | null
  taxAssets: number | null
  otherNonCurrentAssets: number | null
  totalNonCurrentAssets: number | null
  otherAssets: number | null
  totalAssets: number | null
  totalPayables: number | null
  accountPayables: number | null
  otherPayables: number | null
  accruedExpenses: number | null
  shortTermDebt: number | null
  capitalLeaseObligationsCurrent: number | null
  taxPayables: number | null
  deferredRevenue: number | null
  otherCurrentLiabilities: number | null
  totalCurrentLiabilities: number | null
  longTermDebt: number | null
  capitalLeaseObligationsNonCurrent: number | null
  deferredRevenueNonCurrent: number | null
  deferredTaxLiabilitiesNonCurrent: number | null
  otherNonCurrentLiabilities: number | null
  totalNonCurrentLiabilities: number | null
  otherLiabilities: number | null
  capitalLeaseObligations: number | null
  totalLiabilities: number | null
  treasuryStock: number | null
  preferredStock: number | null
  commonStock: number | null
  retainedEarnings: number | null
  additionalPaidInCapital: number | null
  accumulatedOtherComprehensiveIncomeLoss: number | null
  otherTotalStockholdersEquity: number | null
  totalStockholdersEquity: number | null
  totalEquity: number | null
  minorityInterest: number | null
  totalLiabilitiesAndTotalEquity: number | null
  totalInvestments: number | null
  totalDebt: number | null
  netDebt: number | null
  // YoY growth
  cashAndCashEquivalentsYoyGrowth: number | null
  shortTermInvestmentsYoyGrowth: number | null
  cashAndShortTermInvestmentsYoyGrowth: number | null
  netReceivablesYoyGrowth: number | null
  accountsReceivablesYoyGrowth: number | null
  otherReceivablesYoyGrowth: number | null
  inventoryYoyGrowth: number | null
  prepaidsYoyGrowth: number | null
  otherCurrentAssetsYoyGrowth: number | null
  totalCurrentAssetsYoyGrowth: number | null
  propertyPlantEquipmentNetYoyGrowth: number | null
  goodwillYoyGrowth: number | null
  intangibleAssetsYoyGrowth: number | null
  goodwillAndIntangibleAssetsYoyGrowth: number | null
  longTermInvestmentsYoyGrowth: number | null
  taxAssetsYoyGrowth: number | null
  otherNonCurrentAssetsYoyGrowth: number | null
  totalNonCurrentAssetsYoyGrowth: number | null
  otherAssetsYoyGrowth: number | null
  totalAssetsYoyGrowth: number | null
  totalPayablesYoyGrowth: number | null
  accountPayablesYoyGrowth: number | null
  otherPayablesYoyGrowth: number | null
  accruedExpensesYoyGrowth: number | null
  shortTermDebtYoyGrowth: number | null
  capitalLeaseObligationsCurrentYoyGrowth: number | null
  taxPayablesYoyGrowth: number | null
  deferredRevenueYoyGrowth: number | null
  otherCurrentLiabilitiesYoyGrowth: number | null
  totalCurrentLiabilitiesYoyGrowth: number | null
  longTermDebtYoyGrowth: number | null
  capitalLeaseObligationsNonCurrentYoyGrowth: number | null
  deferredRevenueNonCurrentYoyGrowth: number | null
  deferredTaxLiabilitiesNonCurrentYoyGrowth: number | null
  otherNonCurrentLiabilitiesYoyGrowth: number | null
  totalNonCurrentLiabilitiesYoyGrowth: number | null
  otherLiabilitiesYoyGrowth: number | null
  capitalLeaseObligationsYoyGrowth: number | null
  totalLiabilitiesYoyGrowth: number | null
  treasuryStockYoyGrowth: number | null
  preferredStockYoyGrowth: number | null
  commonStockYoyGrowth: number | null
  retainedEarningsYoyGrowth: number | null
  additionalPaidInCapitalYoyGrowth: number | null
  accumulatedOtherComprehensiveIncomeLossYoyGrowth: number | null
  otherTotalStockholdersEquityYoyGrowth: number | null
  totalStockholdersEquityYoyGrowth: number | null
  totalEquityYoyGrowth: number | null
  minorityInterestYoyGrowth: number | null
  totalLiabilitiesAndTotalEquityYoyGrowth: number | null
  totalInvestmentsYoyGrowth: number | null
  totalDebtYoyGrowth: number | null
  netDebtYoyGrowth: number | null
}

// GET /stocks/{ticker}/cash-flow-statements?period={period}&fiscalYearFrom={year}&properties[]={field}
// period: Q1 | Q2 | Q3 | Q4 | FY | quarter
// fiscalYearFrom: optional, defaults to 2022
export interface CashFlowStatement {
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string
  netIncome: number | null
  depreciationAndAmortization: number | null
  deferredIncomeTax: number | null
  stockBasedCompensation: number | null
  changeInWorkingCapital: number | null
  accountsReceivables: number | null
  inventory: number | null
  accountsPayables: number | null
  otherWorkingCapital: number | null
  otherNonCashItems: number | null
  netCashProvidedByOperatingActivities: number | null
  investmentsInPropertyPlantAndEquipment: number | null
  acquisitionsNet: number | null
  purchasesOfInvestments: number | null
  salesMaturitiesOfInvestments: number | null
  otherInvestingActivities: number | null
  netCashProvidedByInvestingActivities: number | null
  netDebtIssuance: number | null
  longTermNetDebtIssuance: number | null
  shortTermNetDebtIssuance: number | null
  netStockIssuance: number | null
  netCommonStockIssuance: number | null
  commonStockIssuance: number | null
  commonStockRepurchased: number | null
  netPreferredStockIssuance: number | null
  netDividendsPaid: number | null
  commonDividendsPaid: number | null
  preferredDividendsPaid: number | null
  otherFinancingActivities: number | null
  netCashProvidedByFinancingActivities: number | null
  effectOfForexChangesOnCash: number | null
  netChangeInCash: number | null
  cashAtEndOfPeriod: number | null
  cashAtBeginningOfPeriod: number | null
  operatingCashFlow: number | null
  capitalExpenditure: number | null
  freeCashFlow: number | null
  incomeTaxesPaid: number | null
  interestPaid: number | null
  // YoY growth
  netIncomeYoyGrowth: number | null
  depreciationAndAmortizationYoyGrowth: number | null
  deferredIncomeTaxYoyGrowth: number | null
  stockBasedCompensationYoyGrowth: number | null
  changeInWorkingCapitalYoyGrowth: number | null
  accountsReceivablesYoyGrowth: number | null
  inventoryYoyGrowth: number | null
  accountsPayablesYoyGrowth: number | null
  otherWorkingCapitalYoyGrowth: number | null
  otherNonCashItemsYoyGrowth: number | null
  netCashProvidedByOperatingActivitiesYoyGrowth: number | null
  investmentsInPropertyPlantAndEquipmentYoyGrowth: number | null
  acquisitionsNetYoyGrowth: number | null
  purchasesOfInvestmentsYoyGrowth: number | null
  salesMaturitiesOfInvestmentsYoyGrowth: number | null
  otherInvestingActivitiesYoyGrowth: number | null
  netCashProvidedByInvestingActivitiesYoyGrowth: number | null
  netDebtIssuanceYoyGrowth: number | null
  longTermNetDebtIssuanceYoyGrowth: number | null
  shortTermNetDebtIssuanceYoyGrowth: number | null
  netStockIssuanceYoyGrowth: number | null
  netCommonStockIssuanceYoyGrowth: number | null
  commonStockIssuanceYoyGrowth: number | null
  commonStockRepurchasedYoyGrowth: number | null
  netPreferredStockIssuanceYoyGrowth: number | null
  netDividendsPaidYoyGrowth: number | null
  commonDividendsPaidYoyGrowth: number | null
  preferredDividendsPaidYoyGrowth: number | null
  otherFinancingActivitiesYoyGrowth: number | null
  netCashProvidedByFinancingActivitiesYoyGrowth: number | null
  effectOfForexChangesOnCashYoyGrowth: number | null
  netChangeInCashYoyGrowth: number | null
  cashAtEndOfPeriodYoyGrowth: number | null
  cashAtBeginningOfPeriodYoyGrowth: number | null
  operatingCashFlowYoyGrowth: number | null
  capitalExpenditureYoyGrowth: number | null
  freeCashFlowYoyGrowth: number | null
  incomeTaxesPaidYoyGrowth: number | null
  interestPaidYoyGrowth: number | null
}

// GET /stocks/{ticker}/key-metrics?period={period}&fiscalYearFrom={year}&properties[]={field}
// period: FY | quarter
// fiscalYearFrom: optional, defaults to 2022
export interface KeyMetrics {
  date: string
  fiscalYear: number
  period: string
  reportedCurrency: string
  marketCap: number | null
  enterpriseValue: number | null
  evToSales: number | null
  evToOperatingCashFlow: number | null
  evToFreeCashFlow: number | null
  evToEbitda: number | null
  netDebtToEbitda: number | null
  currentRatio: number | null
  incomeQuality: number | null
  grahamNumber: number | null
  grahamNetNet: number | null
  taxBurden: number | null
  interestBurden: number | null
  workingCapital: number | null
  investedCapital: number | null
  returnOnAssets: number | null
  operatingReturnOnAssets: number | null
  returnOnTangibleAssets: number | null
  returnOnEquity: number | null
  returnOnInvestedCapital: number | null
  returnOnCapitalEmployed: number | null
  earningsYield: number | null
  freeCashFlowYield: number | null
  capexToOperatingCashFlow: number | null
  capexToDepreciation: number | null
  capexToRevenue: number | null
  sgaToRevenue: number | null
  rndToRevenue: number | null
  stockBasedCompensationToRevenue: number | null
  intangiblesToTotalAssets: number | null
  averageReceivables: number | null
  averagePayables: number | null
  averageInventory: number | null
  daysOfSalesOutstanding: number | null
  daysOfPayablesOutstanding: number | null
  daysOfInventoryOutstanding: number | null
  operatingCycle: number | null
  cashConversionCycle: number | null
  freeCashFlowToEquity: number | null
  freeCashFlowToFirm: number | null
  tangibleAssetValue: number | null
  netCurrentAssetValue: number | null
  // YoY growth
  marketCapYoyGrowth: number | null
  enterpriseValueYoyGrowth: number | null
  evToSalesYoyGrowth: number | null
  evToOperatingCashFlowYoyGrowth: number | null
  evToFreeCashFlowYoyGrowth: number | null
  evToEbitdaYoyGrowth: number | null
  netDebtToEbitdaYoyGrowth: number | null
  currentRatioYoyGrowth: number | null
  incomeQualityYoyGrowth: number | null
  grahamNumberYoyGrowth: number | null
  grahamNetNetYoyGrowth: number | null
  taxBurdenYoyGrowth: number | null
  interestBurdenYoyGrowth: number | null
  workingCapitalYoyGrowth: number | null
  investedCapitalYoyGrowth: number | null
  returnOnAssetsYoyGrowth: number | null
  operatingReturnOnAssetsYoyGrowth: number | null
  returnOnTangibleAssetsYoyGrowth: number | null
  returnOnEquityYoyGrowth: number | null
  returnOnInvestedCapitalYoyGrowth: number | null
  returnOnCapitalEmployedYoyGrowth: number | null
  earningsYieldYoyGrowth: number | null
  freeCashFlowYieldYoyGrowth: number | null
  capexToOperatingCashFlowYoyGrowth: number | null
  capexToDepreciationYoyGrowth: number | null
  capexToRevenueYoyGrowth: number | null
  sgaToRevenueYoyGrowth: number | null
  rndToRevenueYoyGrowth: number | null
  stockBasedCompensationToRevenueYoyGrowth: number | null
  intangiblesToTotalAssetsYoyGrowth: number | null
  averageReceivablesYoyGrowth: number | null
  averagePayablesYoyGrowth: number | null
  averageInventoryYoyGrowth: number | null
  daysOfSalesOutstandingYoyGrowth: number | null
  daysOfPayablesOutstandingYoyGrowth: number | null
  daysOfInventoryOutstandingYoyGrowth: number | null
  operatingCycleYoyGrowth: number | null
  cashConversionCycleYoyGrowth: number | null
  freeCashFlowToEquityYoyGrowth: number | null
  freeCashFlowToFirmYoyGrowth: number | null
  tangibleAssetValueYoyGrowth: number | null
  netCurrentAssetValueYoyGrowth: number | null
}

// GET /stocks/{ticker}/ratios?period={period}&fiscalYearFrom={year}&properties[]={field}
// period: FY | quarter
// fiscalYearFrom: optional, defaults to 2022
export interface Ratios {
  date: string
  fiscalYear: number
  period: string
  reportedCurrency: string
  // Profitability margins
  grossProfitMargin: number | null
  ebitMargin: number | null
  ebitdaMargin: number | null
  operatingProfitMargin: number | null
  pretaxProfitMargin: number | null
  continuousOperationsProfitMargin: number | null
  netProfitMargin: number | null
  bottomLineProfitMargin: number | null
  // Efficiency / turnover
  receivablesTurnover: number | null
  payablesTurnover: number | null
  inventoryTurnover: number | null
  fixedAssetTurnover: number | null
  assetTurnover: number | null
  // Liquidity
  currentRatio: number | null
  quickRatio: number | null
  solvencyRatio: number | null
  cashRatio: number | null
  // Valuation
  priceToEarningsRatio: number | null
  priceToEarningsGrowthRatio: number | null
  priceToBookRatio: number | null
  priceToSalesRatio: number | null
  priceToFreeCashFlowRatio: number | null
  priceToOperatingCashFlowRatio: number | null
  // Leverage
  debtToAssetsRatio: number | null
  debtToEquityRatio: number | null
  debtToCapitalRatio: number | null
  longTermDebtToCapitalRatio: number | null
  financialLeverageRatio: number | null
  // Cash flow
  workingCapitalTurnoverRatio: number | null
  operatingCashFlowRatio: number | null
  operatingCashFlowSalesRatio: number | null
  freeCashFlowOperatingCashFlowRatio: number | null
  debtServiceCoverageRatio: number | null
  interestCoverageRatio: number | null
  shortTermOperatingCashFlowCoverageRatio: number | null
  operatingCashFlowCoverageRatio: number | null
  capitalExpenditureCoverageRatio: number | null
  // Dividend
  dividendPaidAndCapexCoverageRatio: number | null
  dividendPayoutRatio: number | null
  dividendYield: number | null
  dividendYieldPercentage: number | null
  // Per-share
  revenuePerShare: number | null
  netIncomePerShare: number | null
  interestDebtPerShare: number | null
  cashPerShare: number | null
  bookValuePerShare: number | null
  tangibleBookValuePerShare: number | null
  shareholdersEquityPerShare: number | null
  operatingCashFlowPerShare: number | null
  capexPerShare: number | null
  freeCashFlowPerShare: number | null
  // Other
  netIncomePerEbt: number | null
  ebtPerEbit: number | null
  priceToFairValue: number | null
  debtToMarketCap: number | null
  effectiveTaxRate: number | null
  enterpriseValueMultiple: number | null
  // YoY growth
  grossProfitMarginYoyGrowth: number | null
  ebitMarginYoyGrowth: number | null
  ebitdaMarginYoyGrowth: number | null
  operatingProfitMarginYoyGrowth: number | null
  pretaxProfitMarginYoyGrowth: number | null
  continuousOperationsProfitMarginYoyGrowth: number | null
  netProfitMarginYoyGrowth: number | null
  bottomLineProfitMarginYoyGrowth: number | null
  receivablesTurnoverYoyGrowth: number | null
  payablesTurnoverYoyGrowth: number | null
  inventoryTurnoverYoyGrowth: number | null
  fixedAssetTurnoverYoyGrowth: number | null
  assetTurnoverYoyGrowth: number | null
  currentRatioYoyGrowth: number | null
  quickRatioYoyGrowth: number | null
  solvencyRatioYoyGrowth: number | null
  cashRatioYoyGrowth: number | null
  priceToEarningsRatioYoyGrowth: number | null
  priceToEarningsGrowthRatioYoyGrowth: number | null
  priceToBookRatioYoyGrowth: number | null
  priceToSalesRatioYoyGrowth: number | null
  priceToFreeCashFlowRatioYoyGrowth: number | null
  priceToOperatingCashFlowRatioYoyGrowth: number | null
  debtToAssetsRatioYoyGrowth: number | null
  debtToEquityRatioYoyGrowth: number | null
  debtToCapitalRatioYoyGrowth: number | null
  longTermDebtToCapitalRatioYoyGrowth: number | null
  financialLeverageRatioYoyGrowth: number | null
  workingCapitalTurnoverRatioYoyGrowth: number | null
  operatingCashFlowRatioYoyGrowth: number | null
  operatingCashFlowSalesRatioYoyGrowth: number | null
  freeCashFlowOperatingCashFlowRatioYoyGrowth: number | null
  debtServiceCoverageRatioYoyGrowth: number | null
  interestCoverageRatioYoyGrowth: number | null
  shortTermOperatingCashFlowCoverageRatioYoyGrowth: number | null
  operatingCashFlowCoverageRatioYoyGrowth: number | null
  capitalExpenditureCoverageRatioYoyGrowth: number | null
  dividendPaidAndCapexCoverageRatioYoyGrowth: number | null
  dividendPayoutRatioYoyGrowth: number | null
  dividendYieldYoyGrowth: number | null
  dividendYieldPercentageYoyGrowth: number | null
  revenuePerShareYoyGrowth: number | null
  netIncomePerShareYoyGrowth: number | null
  interestDebtPerShareYoyGrowth: number | null
  cashPerShareYoyGrowth: number | null
  bookValuePerShareYoyGrowth: number | null
  tangibleBookValuePerShareYoyGrowth: number | null
  shareholdersEquityPerShareYoyGrowth: number | null
  operatingCashFlowPerShareYoyGrowth: number | null
  capexPerShareYoyGrowth: number | null
  freeCashFlowPerShareYoyGrowth: number | null
  netIncomePerEbtYoyGrowth: number | null
  ebtPerEbitYoyGrowth: number | null
  priceToFairValueYoyGrowth: number | null
  debtToMarketCapYoyGrowth: number | null
  effectiveTaxRateYoyGrowth: number | null
  enterpriseValueMultipleYoyGrowth: number | null
}

// GET /stocks/{ticker}/ttm?properties=...        → TtmMetrics
// GET /financials/ttm?tickers=...&properties=... → TtmMetricsBatchItem[]
//
// Unified trailing-twelve-month metrics — a flat merge of the key-metrics and
// ratios TTM tables plus a few server-computed derived values (ebitda, equity,
// netDebt, grossDebt). Mirrors BE TtmMetricsDto 1:1. When ?properties= is sent,
// the unrequested fields come back as null (the keys are still present), so
// read only the fields you requested.
export interface TtmMetrics {
  // ── Derived (computed server-side) ───────────────────────────
  ebitda: number | null
  equity: number | null
  netDebt: number | null
  grossDebt: number | null

  // ── Shared (present on both source tables) ───────────────────
  enterpriseValue: number | null
  currentRatio: number | null

  // ── Key metrics ──────────────────────────────────────────────
  marketCap: number | null
  evToSales: number | null
  evToOperatingCashFlow: number | null
  evToFreeCashFlow: number | null
  evToEbitda: number | null
  netDebtToEbitda: number | null
  incomeQuality: number | null
  grahamNumber: number | null
  grahamNetNet: number | null
  taxBurden: number | null
  interestBurden: number | null
  workingCapital: number | null
  investedCapital: number | null
  returnOnAssets: number | null
  operatingReturnOnAssets: number | null
  returnOnTangibleAssets: number | null
  returnOnEquity: number | null
  returnOnInvestedCapital: number | null
  returnOnCapitalEmployed: number | null
  earningsYield: number | null
  freeCashFlowYield: number | null
  capexToOperatingCashFlow: number | null
  capexToDepreciation: number | null
  capexToRevenue: number | null
  sgaToRevenue: number | null
  rndToRevenue: number | null
  stockBasedCompensationToRevenue: number | null
  intangiblesToTotalAssets: number | null
  averageReceivables: number | null
  averagePayables: number | null
  averageInventory: number | null
  daysOfSalesOutstanding: number | null
  daysOfPayablesOutstanding: number | null
  daysOfInventoryOutstanding: number | null
  operatingCycle: number | null
  cashConversionCycle: number | null
  freeCashFlowToEquity: number | null
  freeCashFlowToFirm: number | null
  tangibleAssetValue: number | null
  netCurrentAssetValue: number | null

  // ── Ratios ───────────────────────────────────────────────────
  grossProfitMargin: number | null
  ebitMargin: number | null
  ebitdaMargin: number | null
  operatingProfitMargin: number | null
  pretaxProfitMargin: number | null
  continuousOperationsProfitMargin: number | null
  netProfitMargin: number | null
  bottomLineProfitMargin: number | null
  receivablesTurnover: number | null
  payablesTurnover: number | null
  inventoryTurnover: number | null
  fixedAssetTurnover: number | null
  assetTurnover: number | null
  quickRatio: number | null
  solvencyRatio: number | null
  cashRatio: number | null
  priceToEarningsRatio: number | null
  priceToEarningsGrowthRatio: number | null
  forwardPriceToEarningsGrowthRatio: number | null
  priceToBookRatio: number | null
  priceToSalesRatio: number | null
  priceToFreeCashFlowRatio: number | null
  priceToOperatingCashFlowRatio: number | null
  debtToAssetsRatio: number | null
  debtToEquityRatio: number | null
  debtToCapitalRatio: number | null
  longTermDebtToCapitalRatio: number | null
  financialLeverageRatio: number | null
  workingCapitalTurnoverRatio: number | null
  operatingCashFlowRatio: number | null
  operatingCashFlowSalesRatio: number | null
  freeCashFlowOperatingCashFlowRatio: number | null
  debtServiceCoverageRatio: number | null
  interestCoverageRatio: number | null
  shortTermOperatingCashFlowCoverageRatio: number | null
  operatingCashFlowCoverageRatio: number | null
  capitalExpenditureCoverageRatio: number | null
  dividendPaidAndCapexCoverageRatio: number | null
  dividendPayoutRatio: number | null
  dividendYield: number | null
  dividendPerShare: number | null
  revenuePerShare: number | null
  netIncomePerShare: number | null
  interestDebtPerShare: number | null
  cashPerShare: number | null
  bookValuePerShare: number | null
  tangibleBookValuePerShare: number | null
  shareholdersEquityPerShare: number | null
  operatingCashFlowPerShare: number | null
  capexPerShare: number | null
  freeCashFlowPerShare: number | null
  netIncomePerEbt: number | null
  ebtPerEbit: number | null
  priceToFairValue: number | null
  debtToMarketCap: number | null
  effectiveTaxRate: number | null
  enterpriseValueMultiple: number | null
}

// GET /financials/ttm?tickers=... → one item per known ticker.
// `data` is null when the stock exists but has no TTM rows yet; unknown
// tickers are omitted from the response entirely.
export interface TtmMetricsBatchItem {
  ticker: string
  data: TtmMetrics | null
}

// GET /stocks/{ticker}/revenue-product-segmentation?period={period}&fiscalYearFrom={year}
// period: annual | quarter
// fiscalYearFrom: optional, defaults to 2022
export interface RevenueProductSegmentation {
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string | null
  segments: Record<string, number>
}

// GET /stocks/{ticker}/revenue-geographic-segmentation?period={period}&fiscalYearFrom={year}
// period: annual | quarter
// fiscalYearFrom: optional, defaults to 2022
export interface RevenueGeographicSegmentation {
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string | null
  segments: Record<string, number>
}

// GET /stocks/{ticker}/historical-price?from={from}&to={to}
export interface HistoricalPrice {
  date: string
  price: number
  volume: number
}

// GET /stocks/{ticker}/analyst-estimates?period={period}&fiscalYearFrom={year}
// period: FY | Q1 | Q2 | Q3 | Q4 | quarter
// fiscalYearFrom: optional, defaults to 2022
export interface AnalystEstimate {
  date: string
  period: string
  fiscalYear: number
  revenueLow: number
  revenueHigh: number
  revenueAvg: number
  ebitdaLow: number
  ebitdaHigh: number
  ebitdaAvg: number
  ebitLow: number
  ebitHigh: number
  ebitAvg: number
  netIncomeLow: number
  netIncomeHigh: number
  netIncomeAvg: number
  epsAvg: number
  epsHigh: number
  epsLow: number
}

// GET /stocks/{ticker}/insider-trading?from={from}&to={to}
export interface InsiderTrade {
  filingDate: string
  transactionDate: string
  reportingCik: string
  companyCik: string | null
  transactionType: string
  securitiesOwned: number
  reportingName: string
  typeOfOwner: string
  acquisitionOrDisposition: string
  directOrIndirect: string
  formType: string
  securitiesTransacted: number
  price: number
  securityName: string | null
  url: string
  // Computed by BE
  transactionValue: number
  percentageOfHoldings: number | null
  transactionCategory: string
  sentimentDirection: string
  formTypeBase: string
}

// GET /stocks/{ticker}/news?limit={limit}&page={page}
export interface StockNews {
  title: string
  url: string
  publishedDate: string
  publisher: string
  site: string
  text: string | null
  image: string | null
}

// GET /stocks/{ticker}/press-releases?limit={limit}&page={page}
export interface PressRelease {
  title: string
  url: string
  publishedDate: string
  publisher: string
  site: string
  text: string | null
  image: string | null
}

// GET /stocks/{ticker}/analysts/price-target-consensus
export interface PriceTargetConsensus {
  targetHigh: number | null
  targetLow: number | null
  targetConsensus: number | null
}

// GET /stocks/{ticker}/analysts/grades-consensus
export interface GradesConsensus {
  strongBuy: number
  buy: number
  hold: number
  sell: number
  strongSell: number
  consensus: string
}

// GET /earnings-calendar?from={from}&to={to}&limit={limit}&tickers[]={ticker}
// from/to: ISO date (YYYY-MM-DD)
// limit: optional, defaults to 5
// tickers: optional array; when present, only matching tickers are returned
export interface EarningsCalendarDay {
  date: string
  totalCount: number
  earnings: EarningsCalendar[]
}

export interface EarningsCalendar {
  ticker: string
  stockName: string
  date: string
  epsActual: number | null
  epsEstimated: number | null
  revenueActual: number | null
  revenueEstimated: number | null
  announcementTime: string | null
}

// POST /auth/discord → response body
export interface AuthResult {
  id: string
  discordId: string | null
  email: string | null
  username: string
  globalName: string | null
  avatarUrl: string | null
  patreonMember: boolean
  plan: SubscriptionPlan | null
}

// GET /auth/me
export interface CurrentUser {
  id: string
  discordId: string | null
  email: string | null
  username: string
  globalName: string | null
  avatarUrl: string | null
  patreonMember: boolean
  plan: SubscriptionPlan | null
  // Report-language preference ("en" | "cs"). Drives the language of AI reports
  // and summaries only (the app UI is always English). Set via PUT /auth/language.
  language: string
  // Max alerts this user may have ENABLED at once (0 = no subscription).
  // Config-driven and plan-dependent — never hardcode the per-tier values.
  alertLimit: number
}

// POST /auth/register → request body
export interface RegisterRequest {
  email: string
  password: string
  username: string
}

// POST /auth/login → request body
export interface LoginRequest {
  email: string
  password: string
}

// POST /auth/change-password → request body
export interface ChangePasswordRequest {
  currentPassword: string
  newPassword: string
}

// ─────────────────────────────────────────────────────────────
// Subscriptions
// ─────────────────────────────────────────────────────────────

export const SubscriptionPlan = {
  Tier1: 'Tier1',
  Tier2: 'Tier2',
  Tier3: 'Tier3',
} as const
export type SubscriptionPlan
  = (typeof SubscriptionPlan)[keyof typeof SubscriptionPlan]

export const SubscriptionStatus = {
  Incomplete: 'Incomplete',
  Active: 'Active',
  Canceling: 'Canceling',
  PastDue: 'PastDue',
  Canceled: 'Canceled',
  Unpaid: 'Unpaid',
} as const
export type SubscriptionStatus
  = (typeof SubscriptionStatus)[keyof typeof SubscriptionStatus]

// POST /subscriptions/checkout → request body
export interface CreateCheckoutRequest {
  plan: SubscriptionPlan
  successUrl: string
  cancelUrl: string
}

// POST /subscriptions/checkout → response body
export interface CreateCheckoutResponse {
  url: string
}

// POST /subscriptions/portal → request body
export interface CreatePortalRequest {
  returnUrl: string
}

// POST /subscriptions/portal → response body
export interface CreatePortalResponse {
  url: string
}

// GET /watchlist
export interface Watchlist {
  id: string
  name: string
  createdAt: string
  autoGenerateReport: boolean
}

// POST /watchlist → request body
export interface CreateWatchlistRequest {
  name: string
}

// POST /watchlist → response body (201 Created)
export interface CreateWatchlistResponse {
  id: string
}

// PATCH /watchlist/{id} → request body (204 No Content on success).
export interface RenameWatchlistRequest {
  name: string
}

// PUT /watchlist/{id}/auto-generate → request body (204 No Content on success).
// Dedicated endpoint for toggling the weekly report auto-generation flag on
// a single watchlist. Kept separate from PATCH so the rename endpoint and its
// validation stay untouched.
export interface UpdateWatchlistAutoGenerateRequest {
  enabled: boolean
}

// DELETE /watchlist/{id} → 204 No Content, no response body

// User-entered reason for tracking a stock on a watchlist. Serialized by the
// BE as a plain string (parsed case-insensitively on write).
export const WatchlistReason = {
  Buy: 'Buy',
  Sell: 'Sell',
  Hold: 'Hold',
  Watch: 'Watch',
} as const

export type WatchlistReason
  = (typeof WatchlistReason)[keyof typeof WatchlistReason]

// GET /watchlist/{id}/stocks → WatchlistStock[] (ordered by when each was
// added). Replaces the former plain string[] ticker payload — each row now
// carries the user-entered metadata next to the ticker.
export interface WatchlistStock {
  ticker: string
  sellTarget: number | null
  buyTarget: number | null
  note: string | null
  reason: WatchlistReason | null
}

// PUT /watchlist/{id}/stocks/{stockId} → request body. Full replace of all
// four fields — a field sent as null (or omitted) is cleared, so always send
// the complete desired state. `stockId` is the Stock entity GUID (the same
// value as StockSummary.id), not the ticker.
// 200 → updated WatchlistStock, 400 → plain-string validation error, 404 →
// watchlist not owned or stock not in this watchlist.
export interface UpdateWatchlistStockRequest {
  sellTarget: number | null
  buyTarget: number | null
  note: string | null
  reason: WatchlistReason | null
}

// POST   /watchlist/{id}/stocks → request body (batch add)
// DELETE /watchlist/{id}/stocks → request body (batch remove)
export interface WatchlistTickersRequest {
  tickers: string[]
}

// POST /watchlist/{id}/stocks → response body
export interface AddStocksToWatchlistResponse {
  addedCount: number
  notFoundTickers: string[]
}

// DELETE /watchlist/{id}/stocks → response body
export interface RemoveStocksFromWatchlistResponse {
  removedCount: number
}

// Legacy — to be removed after FE migrates to watchlists
// POST /watchlist/favorite/{ticker} → toggle response
// GET  /watchlist/favorite/{ticker} → check response
export interface FavoriteResult {
  isFavorite: boolean
}

// GET /watchlist/favorites → string[] (list of tickers)

// GET /stocks?tickers=AAPL,MSFT,GOOGL
export interface StockSummary {
  id: string
  ticker: string
  name: string
  exchange: string
  sector: string
  currency: string
  logoUrl: string | null
  price: number | null
  change: number | null
  changePct: number | null
  marketCap: number | null
}

// GET /watchlist/contains/{ticker} → Watchlist[] (watchlists containing the ticker)
// Returns empty array if the ticker is not in any watchlist

// ─────────────────────────────────────────────────────────────
// Reports
// ─────────────────────────────────────────────────────────────

// Report type discriminator stored on the server in Report.Type.
// New report categories add a constant here so the value stays consistent
// across the FE and BE.
export const ReportType = {
  WatchlistWeekly: 'WatchlistWeekly',
} as const
export type ReportType = (typeof ReportType)[keyof typeof ReportType]

// Per-stock entry within a weekly watchlist report (only stocks Claude wrote about).
export interface StockReportItem {
  ticker: string
  priceChangePct: number
  headline: string
  drivers: string[]
  outlook: 'Bullish' | 'Bearish' | 'Neutral'
  watchPoints: string[]
  // 1-2 factual sentences on how the week's price sits vs the user's own
  // buy/sell target and reason. Null when the user set no metadata on that
  // watchlist stock; absent in reports generated before this field existed
  // (deserializes as null). Never contains advice.
  positioningNote: string | null
}

// Body of a generated weekly watchlist report.
// `stocks` and `quietStocks` may come back as `null` when Claude returns no
// entries in that bucket — treat them as empty arrays on the FE.
export interface WatchlistWeeklyReport {
  weekStart: string
  weekEnd: string
  summary: string
  stocks: StockReportItem[] | null
  quietStocks: string[] | null
}

// GET /reports/watchlist/{watchlistId} → ReportSummary[]
// Lightweight summary (no content payload) for "list reports" views.
export interface ReportSummary {
  id: string
  type: ReportType
  watchlistId: string | null
  periodStart: string
  periodEnd: string
  createdAt: string
}

// POST /reports/watchlist/{watchlistId}/weekly → response body
// 201 Created for fresh report, 200 OK if the same week already exists (idempotent).
// 400 BadRequest when the watchlist has no stocks; 404 NotFound when the watchlist
// does not belong to the user.
export interface GenerateWatchlistReportResponse {
  id: string
  report: WatchlistWeeklyReport
}

// GET /reports/{id} → response body
// Content is type-discriminated; for now only WatchlistWeekly is supported.
export interface GetReportResponse {
  type: ReportType
  content: WatchlistWeeklyReport
}

// ─────────────────────────────────────────────────────────────
// Tokens
// ─────────────────────────────────────────────────────────────

// GET /tokens/balance → response body
// Returns the remaining token allowance for the authenticated user along
// with the monthly allocation derived from their subscription tier and the
// timestamp when the balance will reset.
export interface TokenBalance {
  balance: number
  monthlyAllocation: number
  // null when no scheduled reset (e.g. no active plan) — render as '—'.
  resetsAt: string | null
}

// ─────────────────────────────────────────────────────────────
// Portfolio
// ─────────────────────────────────────────────────────────────
//
// The portfolio is a single implicit set of tickers per user (no names, no
// quantity/cost-basis yet). All endpoints require auth. Add/remove mirror the
// watchlist response shapes.

// GET /portfolio → PortfolioHolding[]
export interface PortfolioHolding {
  ticker: string
  companyName: string
  // May be null — fall back to a placeholder / initials (StockLogo).
  logoUrl: string | null
}

// POST   /portfolio/stocks → body { tickers: string[] } (reuse
//        WatchlistTickersRequest) → AddStocksToPortfolioResponse
// DELETE /portfolio/stocks → body { tickers: string[] } →
//        RemoveStocksFromPortfolioResponse
export interface AddStocksToPortfolioResponse {
  addedCount: number
  notFoundTickers: string[]
}

export interface RemoveStocksFromPortfolioResponse {
  removedCount: number
}

// ─────────────────────────────────────────────────────────────
// Dashboard (earnings + insider over a portfolio / watchlist source)
// ─────────────────────────────────────────────────────────────
//
// Every dashboard endpoint is computed over a SOURCE: the user's portfolio by
// default, or one of their watchlists when `watchlistId` is passed. An unowned
// / non-existent watchlistId → 404 for the whole endpoint; a valid-but-empty
// source → 200 with an empty list. List pagination: `page` is 0-based, `limit`
// 1–100 (out of range → 400). Highlights `limit` is silently clamped to 1–50.

// First char of the SEC Form 4 `transactionType` maps to a category +
// sentiment. Serialized by the BE as plain strings.
export const TransactionCategory = {
  OpenMarketBuy: 'OpenMarketBuy',
  OpenMarketSell: 'OpenMarketSell',
  OptionExercise: 'OptionExercise',
  Award: 'Award',
  Gift: 'Gift',
  Other: 'Other',
} as const
export type TransactionCategory
  = (typeof TransactionCategory)[keyof typeof TransactionCategory]

// Shared by insider rows (sentimentDirection) and AI summaries
// (earnings.outlook / insider.sentiment).
export const SentimentDirection = {
  Bullish: 'Bullish',
  Bearish: 'Bearish',
  Neutral: 'Neutral',
} as const
export type SentimentDirection
  = (typeof SentimentDirection)[keyof typeof SentimentDirection]

// Earnings announcement timing (FMP). Commonly 'bmo' (before market open) or
// 'amc' (after market close); null/unknown → render no badge.
export type AnnouncementTime = 'bmo' | 'amc'

// GET /dashboard/earnings → DashboardEarningsPage
// Coverage: all past history plus up to +14 days ahead, newest first.
export interface DashboardEarnings {
  // ⚠️ NOT stable across imports — always use a freshly-fetched id straight
  // before calling /ai/earnings/{id}/summary; never persist it client-side.
  id: string
  stockId: string
  ticker: string
  companyName: string
  date: string // yyyy-MM-dd
  announcementTime: string | null // 'bmo' | 'amc' | null
  // Derived: true when epsActual or revenueActual is present (results are in).
  reported: boolean
  epsActual: number | null
  epsEstimated: number | null
  // (actual − est)/|est| × 100, 2dp. null when either is null or est = 0 —
  // render as '—', never '0%'.
  epsSurprisePct: number | null
  revenueActual: number | null
  revenueEstimated: number | null
  revenueSurprisePct: number | null
  // Matched report keys for the detail view's report batch calls. Null until
  // the 10-Q/10-K is filed/imported or when no confident match exists — then
  // render "report not available yet" (never call the batch endpoints).
  fiscalYear: number | null
  period: string | null // 'Q1' | 'Q2' | 'Q3' | 'Q4' | 'FY'
  aiSummaryAvailable: boolean
  aiSummaryUnlocked: boolean
  // Per-user read state (default false). Toggled via POST/DELETE /dashboard/earnings/read.
  isRead: boolean
}

export interface DashboardEarningsPage {
  totalCount: number
  items: DashboardEarnings[]
}

// GET /dashboard/earnings/highlights → DashboardEarningsItem[]
// Slim strip of the most recent *reported* earnings, date desc. May be [].
export interface DashboardEarningsItem {
  id: string
  stockId: string
  ticker: string
  date: string
  epsSurprisePct: number | null
  revenueSurprisePct: number | null
  aiSummaryAvailable: boolean
  isRead: boolean
}

// GET /dashboard/insider → DashboardInsiderPage
// Coverage: all history, newest filing first (filingDate desc).
export interface DashboardInsider {
  // Insider trade row id — handle for /ai/insider/{id}/summary. Stable, but
  // still read it fresh from the current list for safety.
  id: string
  stockId: string
  ticker: string
  companyName: string
  filingDate: string // ISO-8601 UTC, date-level
  // Drives the AI window + shared cache key (stockId + transactionDate).
  transactionDate: string // ISO-8601 UTC, date-level
  reportingName: string
  typeOfOwner: string
  transactionType: string // raw FMP value, first char is the SEC code
  transactionCategory: TransactionCategory
  sentimentDirection: SentimentDirection
  acquisitionOrDisposition: string // 'A' | 'D'
  directOrIndirect: string // 'D' | 'I'
  formType: string
  formTypeBase: string // amendment suffix stripped: '4/A' → '4'
  securitiesTransacted: number
  securitiesOwned: number
  // ⚠️ Frequently 0 for non-open-market lines (RSU/option/award/gift). Show a
  // dollar value only when price > 0; otherwise a category badge + share count.
  price: number
  transactionValue: number // securitiesTransacted × price (0 whenever price = 0)
  percentageOfHoldings: number | null
  securityName: string | null
  url: string // SEC filing URL
  // Shared by all same-day trades of a stock (cache key = stockId + date).
  aiSummaryAvailable: boolean
  aiSummaryUnlocked: boolean
  // Per-user read state (default false). Toggled via POST/DELETE /dashboard/insider/read.
  isRead: boolean
}

export interface DashboardInsiderPage {
  totalCount: number
  items: DashboardInsider[]
}

// GET /dashboard/insider/highlights → DashboardInsiderItem[]
// Conviction strip: open-market P/S only, last 90 days, by transactionValue
// desc. Frequently [] for mega-caps whose insiders only get RSUs — render an
// empty state, not an error.
export interface DashboardInsiderItem {
  id: string
  stockId: string
  ticker: string
  transactionDate: string
  reportingName: string
  transactionCategory: TransactionCategory
  sentimentDirection: SentimentDirection
  transactionValue: number
  aiSummaryAvailable: boolean
  isRead: boolean
}

// GET /dashboard/filings/highlights?limit= → InvestorFilingHighlight[]
// GLOBAL strip (no portfolio/watchlist source — never pass watchlistId) of the
// most recent 13F filings, newest filed first. [] off-season is normal — render
// an empty state, not an error. Read markers: POST/DELETE
// /dashboard/filings/read { ids } → { count } (idempotent, ≤500 ids).
export interface InvestorFilingHighlight {
  id: string
  slug: string
  kind: string
  displayName: string
  filerName: string
  year: number
  quarter: number
  label: string // reported quarter, e.g. 'Q1 2026'
  filingDate: string // ISO-8601
  formType: string // '13F-HR' | '13F-HR/A'
  isAmendment: boolean
  isRead: boolean
}

// ─────────────────────────────────────────────────────────────
// AI Summaries (token-gated; earnings = 20 tokens, insider = 20 tokens —
// mirrors BE TokenCosts, surfaced via config/tokenCosts.ts)
// ─────────────────────────────────────────────────────────────
//
// Flag-driven flow off the list rows:
//   unlocked             → GET (free)
//   available, !unlocked → POST (fast unlock, no AI call)
//   !available           → POST (fresh generation; can take up to minutes)
// POST → 200 content | 402 InsufficientTokensError | 404 unknown id.
// GET  → 200 content (only when the caller has unlocked) | 404 otherwise.

// POST/GET /ai/earnings/{earningsId}/summary
export interface EarningsSummaryContent {
  summary: string // 3–5 sentence narrative
  highlights: string[]
  pros: string[]
  cons: string[]
  outlook: SentimentDirection
}

// POST/GET /ai/insider/{insiderTradeId}/summary
// Covers the stock's insider activity in the 90 days up to (and including)
// this trade's transactionDate. Shared per (stockId, transactionDate).
export interface InsiderSummaryContent {
  summary: string
  highlights: string[]
  pros: string[]
  cons: string[]
  sentiment: SentimentDirection
}

// 402 response body for the AI POST endpoints.
export interface InsufficientTokensError {
  balance: number
  required: number
}

// ─────────────────────────────────────────────────────────────
// Financial report batch endpoints (earnings detail)
// ─────────────────────────────────────────────────────────────
//
// Five per-type batch POSTs serve the earnings detail page using a row's
// (ticker, fiscalYear, period). A single-stock detail is a one-item batch.
//   POST /financials/income-statements?properties=…    body ReportPeriodRequest[]
//   POST /financials/balance-sheets?properties=…
//   POST /financials/cash-flow-statements?properties=…
//   POST /financials/key-metrics?properties=…
//   POST /financials/ratios?properties=…
// `?properties=` (CSV) trims VALUES (non-requested numeric fields come back
// null; metadata always populated), not the object shape. The `data` payload
// reuses the existing IncomeStatement / BalanceSheet / CashFlowStatement /
// KeyMetrics / Ratios shapes (each numeric field has a `…YoyGrowth` sibling).
// 400 only on an empty body; a cell with no report comes back `data: null`.

// Matched report fiscal period.
export const ReportPeriod = {
  Q1: 'Q1',
  Q2: 'Q2',
  Q3: 'Q3',
  Q4: 'Q4',
  FY: 'FY',
} as const
export type ReportPeriod = (typeof ReportPeriod)[keyof typeof ReportPeriod]

// One requested cell in a report batch.
export interface ReportPeriodRequest {
  ticker: string
  fiscalYear: number
  period: string
}

// One returned cell — the request keys are echoed back for correlation, with
// `data: null` when no report matched that cell.
export interface ReportItem<T> {
  ticker: string
  fiscalYear: number
  period: string
  data: T | null
}

// The five report statement types as served by the batch endpoints.
export type ReportStatementType
  = | 'income-statements'
    | 'balance-sheets'
    | 'cash-flow-statements'
    | 'key-metrics'
    | 'ratios'

// ─────────────────────────────────────────────────────────────
// Investors (13F super-investor / Filer module)
// All endpoints require auth (JWT). Field names are camelCase.
// Canonical 13F module.
// ─────────────────────────────────────────────────────────────

// Generic paged envelope used by Gridify-backed list endpoints.
export interface PagedList<T> {
  items: T[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

// A single fiscal quarter a filer reported in.
export interface InvestorQuarter {
  year: number
  quarter: number
  label: string // e.g. "Q1 2025"
}

// One of an investor's largest positions — surfaced on the list card.
export interface InvestorTopPosition {
  ticker: string | null // null for exotics not in our Stock table
  nameOfIssuer: string
  logoUrl: string | null
  weightPct: number
}

// GET /investors → PagedList<InvestorListItem>
// `featured` defaults true; default sort `aum desc`.
// Fields marked (enrich) are part of the pending BE enrichment so cards avoid
// N+1 calls — they are optional and the UI degrades gracefully when absent.
export interface InvestorListItem {
  slug: string
  kind: string // "person" | "filer"
  displayName: string
  filerName: string
  style: string | null
  styleLabel: string | null
  // Wikipedia lead image (hotlinked); null → initials fallback in Avatar.vue.
  photoUrl: string | null
  assetsUnderManagement: number | null
  positionsCount: number | null
  performance1Year: number | null
  lastQuarter: string | null
  // (enrich) — top 5 positions by weight in the latest quarter
  topPositions?: InvestorTopPosition[] | null
  // (enrich) — total portfolio market value (= performance.marketValue)
  portfolioValueUsd?: number | null
  // (enrich) — portfolio value % change quarter-over-quarter / year-over-year
  changeQoQPct?: number | null
  changeYoYPct?: number | null
  // (enrich) — for the "Excess returns vs track record" scatter:
  // annualized outperformance vs S&P 500 since inception (= FilerPerformance
  // perfVsSpySinceInception) and the length of the track record in years.
  perfVsSpySinceInception?: number | null
  trackRecordYears?: number | null
}

// A related person attached to a filer (e.g. fund managers).
export interface RelatedPerson {
  slug: string
  name: string
  role: string | null
}

// GET /investors/{slug} → InvestorDetail
export interface InvestorDetail {
  slug: string
  kind: string
  displayName: string
  filerName: string
  style: string | null
  styleLabel: string | null
  bio: string | null
  bioCs: string | null
  // Wikipedia lead image + "Wikipedia: {article url}" attribution string —
  // render a small source link for license hygiene.
  photoUrl: string | null
  photoAttribution: string | null
  assetsUnderManagement: number | null
  latestQuarter: InvestorQuarter | null
  holdingsCount: number | null
  optionsCount: number | null
  otherPersons: RelatedPerson[]
}

// GET /investors/{slug}/performance → InvestorPerformance (scalar aggregates;
// no time-series — vs-S&P500 rendered as a track-record bar chart for now).
export interface InvestorPerformance {
  marketValue: number | null
  positionsCount: number | null
  averageHoldingPeriodQuarters: number | null
  turnover: number | null
  performance1Year: number | null
  performance3Year: number | null
  performance5Year: number | null
  performanceSinceInception: number | null
  perfVsSpy1Year: number | null
  perfVsSpy3Year: number | null
  perfVsSpy5Year: number | null
  perfVsSpySinceInception: number | null
  lastFilingDate: string | null
  lastQuarter: string | null
}

// Sector/industry allocation row for the allocation donut.
export interface FilerSector {
  industryTitle: string
  weight: number
  lastWeight: number
  changeInWeight: number
  performance: number | null
}

// A single position in an investor's quarterly snapshot.
export interface FilerHolding {
  stockId: string | null
  ticker: string | null
  symbol: string | null
  cusip: string
  nameOfIssuer: string
  logoUrl: string | null
  industry: string | null
  sector: string | null
  currentPrice: number | null
  shares: number
  snapshotValueUsd: number
  currentValueUsd: number | null
  weightPct: number
  lastWeightPct: number | null
  changeInWeightPct: number | null
  avgPricePaid: number | null
  performanceVsAvgBuy: number | null
  // FMP quarter-end price at the filing (split-exact); null until the filer is
  // resynced — the FE falls back to ≈ snapshotValueUsd/shares.
  reportedPrice: number | null
  // 52-week range from the stock quote; null until the quote import runs.
  yearLow: number | null
  yearHigh: number | null
  ownershipPct: number | null
  changeInOwnershipPct: number | null
  sharesDelta: number | null
  action: string | null // Buy | Sell | Add | Reduce
  isNew: boolean | null
  isSoldOut: boolean | null
  firstAddedQuarter: string | null
  holdingPeriodQuarters: number | null
  putCallShare: string // PUT | CALL | SHARE
}

// GET /investors/{slug}/holdings?year=&quarter= → HoldingsSnapshot
// `total*` values are summed over the returned (paged) positions.
export interface HoldingsSnapshot {
  year: number
  quarter: number
  totalPositions: number
  totalSnapshotValueUsd: number
  totalCurrentValueUsd: number | null
  positions: FilerHolding[]
  sectors: FilerSector[]
  page: number
  pageSize: number
  totalPages: number
}

// `current` position shape on the holding-detail endpoint (no stock identity).
export interface FilerHoldingPosition {
  shares: number
  snapshotValueUsd: number
  currentValueUsd: number | null
  weightPct: number
  lastWeightPct: number | null
  changeInWeightPct: number | null
  avgPricePaid: number | null
  performanceVsAvgBuy: number | null
  ownershipPct: number | null
  changeInOwnershipPct: number | null
  sharesDelta: number | null
  action: string | null
  isNew: boolean | null
  isSoldOut: boolean | null
  firstAddedQuarter: string | null
  holdingPeriodQuarters: number | null
  putCallShare: string
}

// One quarter in a position's history — the "when bought/sold" activity timeline.
export interface FilerHoldingTransaction {
  year: number
  quarter: number
  shares: number
  sharesDelta: number | null
  action: string | null
  valueUsd: number
  weightPct: number
  // Split-exact quarter-end price; null until resynced (FE keeps the ≈ fallback).
  reportedPrice: number | null
}

// GET /investors/{slug}/transactions → PagedList<InvestorTransaction>
// One changed holding in one quarter, flattened across the whole portfolio —
// the cross-stock activity feed (newest first). Distinct from
// FilerHoldingTransaction, which is scoped to a single holding.
export interface InvestorTransaction {
  stockId: string | null
  ticker: string | null
  symbol: string | null
  nameOfIssuer: string
  logoUrl: string | null
  year: number
  quarter: number
  label: string // "Q3 2024"
  action: string | null
  sharesDelta: number | null
  shares: number
  weightPct: number
  changeInWeightPct: number | null
  valueUsd: number
  isNew: boolean | null
  isSoldOut: boolean | null
  putCallShare: string // PUT | CALL | SHARE
}

// Lightweight investor reference embedded in the holding-detail response.
export interface InvestorRef {
  slug: string
  kind: string
  displayName: string
  filerName: string
}

// GET /investors/{slug}/holdings/{ticker} → InvestorHoldingDetail
export interface InvestorHoldingDetail {
  investor: InvestorRef
  // Null when the security isn't in our stocks table (foreign/delisted); the
  // accordion still renders holding + transactions.
  stock: StockSummary | null
  current: FilerHoldingPosition
  totalReturnPct: number | null
  unrealizedGainUsd: number | null
  transactions: FilerHoldingTransaction[]
}

// One institutional holder of a stock — for the stock-detail Investors tab.
export interface StockInvestorPosition {
  slug: string
  kind: string
  displayName: string
  filerName: string
  style: string | null
  styleLabel: string | null
  shares: number
  valueUsd: number
  weightPct: number
  sharesDelta: number | null
  action: string | null
  isNew: boolean | null
  isSoldOut: boolean | null
  firstAddedQuarter: string | null
  // (enrich) — this holder's stake as a % of the company's shares outstanding.
  // Pending BE (needs shares-outstanding join); rendered only when present.
  ownershipPct?: number | null
}

// GET /stocks/{ticker}/investors → StockInvestors
export interface StockInvestors {
  year: number
  quarter: number
  investors: StockInvestorPosition[]
  // (enrich) — % of the company's shares outstanding held by all reporting
  // institutions combined. Pending BE; the header stat hides until present.
  pctHeldByInstitutions?: number | null
}

// One quarter in the institutional-ownership trend — aggregated across all
// tracked 13F filers holding the stock that quarter.
export interface StockInvestorHistoryPoint {
  year: number
  quarter: number
  label: string // "Q3 2024"
  holdersCount: number
  totalShares: number
  totalValueUsd: number
  // (enrich) — % of shares outstanding; needs a shares-outstanding join. Optional.
  pctHeldByInstitutions?: number | null
}

// GET /stocks/{ticker}/investors/history → per-quarter institutional-ownership
// trend (chronological). Pending BE — the trend chart shows an empty state
// until this endpoint exists.
export interface StockInvestorsHistory {
  ticker: string
  points: StockInvestorHistoryPoint[]
}

// GET /investors/{slug}/performance/quarterly → per-quarter (non-cumulative)
// returns vs the S&P 500 — the "which quarters did he beat the index" bars.
// ⚠️ BE-pending: the FE is wired and shows an empty state until this ships.
export interface QuarterlyPerformancePoint {
  year: number
  quarter: number
  label: string // "Q1 2024"
  returnPct: number
  spyReturnPct: number
}

export interface QuarterlyPerformance {
  points: QuarterlyPerformancePoint[]
}

// GET /investors/performance/stats → "X of N curated investors beat the
// S&P 500" per horizon. `total` counts only investors with data for that
// horizon (newer filers lack 5Y/inception figures) — denominators differ.
export interface PerformanceBeatStat {
  period: string // "1Y" | "3Y" | "5Y" | "SinceInception"
  beating: number
  total: number
}

export interface PerformanceStats {
  horizons: PerformanceBeatStat[]
}

// FMP all-institutions aggregate for a stock — the TRUE "held by institutions"
// figures (~12k filers, vs. our curated set). Nullable as a whole.
export interface StockPositionsSummary {
  investorsHolding: number | null
  investorsHoldingChange: number | null
  numberOf13FShares: number | null
  totalInvested: number | null
  ownershipPercent: number | null
  newPositions: number | null
  increasedPositions: number | null
  closedPositions: number | null
  reducedPositions: number | null
  totalCalls: number | null
  totalPuts: number | null
  putCallRatio: number | null
}

// One row of the all-holders (reverse 13F) view. Curated investors carry
// non-null slug/kind/displayName (link them to the profile); others are plain rows.
export interface StockAllInvestorPosition {
  cik: string
  investorName: string
  slug: string | null
  kind: string | null
  displayName: string | null
  shares: number
  sharesDelta: number | null
  valueUsd: number
  weightPct: number | null // weight in the HOLDER's portfolio
  changeInWeightPct: number | null
  isNew: boolean | null
  isSoldOut: boolean | null
  ownershipPct: number | null // % of the company this holder owns
  avgPricePaid: number | null
  quarterEndPrice: number | null
  putCallShare: string
}

// GET /stocks/{ticker}/investors/all?page=&pageSize= → paged all-holders view.
// ⚠️ First request per (stock, quarter) lazily imports from FMP and can take
// tens of seconds for mega-caps — show a patient loading state.
export interface StockAllInvestors {
  year: number
  quarter: number
  summary: StockPositionsSummary | null
  items: StockAllInvestorPosition[]
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

// ── Alerts (definition + management) ───────────────────────────────────────
// Alerts fire and deliver server-side; the fired history is exposed via
// GET /alerts/fires (see AlertFireDto below). All code fields below are
// stable English enum names (never localized); the FE maps them to display
// labels. See marketpal-api/docs/frontend/alerts-management.md.

export const ALERT_TYPE = {
  MetricThreshold: 'MetricThreshold',
  ReportEvent: 'ReportEvent',
} as const
export type AlertType = (typeof ALERT_TYPE)[keyof typeof ALERT_TYPE]

export const ALERT_OPERATOR = {
  GreaterThan: 'GreaterThan',
  LessThan: 'LessThan',
  GreaterThanOrEqual: 'GreaterThanOrEqual',
  LessThanOrEqual: 'LessThanOrEqual',
  EqualTo: 'EqualTo',
} as const
export type AlertOperator = (typeof ALERT_OPERATOR)[keyof typeof ALERT_OPERATOR]

export const ALERT_FREQUENCY = {
  Annual: 'Annual',
  Quarterly: 'Quarterly',
} as const
export type AlertFrequency = (typeof ALERT_FREQUENCY)[keyof typeof ALERT_FREQUENCY]

export const ALERT_EVENT_TYPE = {
  Earnings: 'Earnings',
  Insider: 'Insider',
} as const
export type AlertEventType = (typeof ALERT_EVENT_TYPE)[keyof typeof ALERT_EVENT_TYPE]

export const ALERT_DELIVERY_CHANNEL = {
  Email: 'Email',
  Discord: 'Discord',
} as const
export type AlertDeliveryChannel
  = (typeof ALERT_DELIVERY_CHANNEL)[keyof typeof ALERT_DELIVERY_CHANNEL]

// GET /alerts, GET /alerts/{id}, PATCH /alerts/{id} — discriminated by `type`.
// When type === 'MetricThreshold' the four metric fields are set and
// `eventType` is null; when type === 'ReportEvent' `eventType` is set and the
// four metric fields are null.
export interface AlertDto {
  id: string
  type: AlertType
  ticker: string
  name: string
  isEnabled: boolean
  deliveryChannels: AlertDeliveryChannel[]
  metricName: string | null
  operator: AlertOperator | null
  thresholdValue: number | null
  frequency: AlertFrequency | null
  eventType: AlertEventType | null
  // Report alerts only: whether the delivered notification includes the AI
  // summary. null on metric alerts (not applicable — hide the toggle).
  generateAiSummary: boolean | null
  createdAt: string
}

// GET /alerts/metrics → server-owned allow-list, grouped by financial source.
// A metric token can appear under more than one source (e.g. CurrentRatio);
// it is still one valid token. Static per deploy → safe to cache client-side.
export interface AlertMetricGroup {
  source: string
  metrics: string[]
}

// POST /alerts/metric
export interface CreateMetricAlertRequest {
  ticker: string
  metricName: string
  operator: AlertOperator
  thresholdValue: number
  frequency: AlertFrequency
  deliveryChannels: AlertDeliveryChannel[]
  name: string
}

// POST /alerts/report
export interface CreateReportAlertRequest {
  ticker: string
  eventType: AlertEventType
  deliveryChannels: AlertDeliveryChannel[]
  name: string
  // Include the AI summary in delivered notifications (omit = true on the BE).
  generateAiSummary?: boolean
}

// PATCH /alerts/{id} — partial; the rule itself (stock/metric/operator/
// threshold/frequency/event) is immutable — change it by delete + recreate.
export interface UpdateAlertRequest {
  name?: string
  isEnabled?: boolean
  deliveryChannels?: AlertDeliveryChannel[]
  // Report alerts only — omit to leave unchanged (and always omit for metric).
  generateAiSummary?: boolean
}

// POST /alerts/{metric,report} → { id, createdDisabled }. Creation never
// fails on the enabled-limit — at the limit the alert is saved DISABLED and
// `createdDisabled` is true so the FE can message it.
export interface CreateAlertResponse {
  id: string
  createdDisabled: boolean
}

// ── Alert fires (history feed) ─────────────────────────────────────────────
// GET /alerts/fires — one row per time an alert triggered, newest first.
// `status` is the DELIVERY status (Pending → Sent/Failed, flips once the
// delivery job runs) — it says nothing about the alert condition itself.
// See marketpal-api/docs/frontend/alerts-history.md.

export const ALERT_FIRE_STATUS = {
  Pending: 'Pending',
  Sent: 'Sent',
  Failed: 'Failed',
} as const
export type AlertFireStatus
  = (typeof ALERT_FIRE_STATUS)[keyof typeof ALERT_FIRE_STATUS]

// Metric vs report fields are mutually exclusive — branch on `type`.
// `firedForPeriod` is overloaded: a period label ("FY-2025") on metric fires,
// an earnings date ("2026-02-01") on Earnings fires, null on Insider fires.
export interface AlertFireDto {
  id: string
  alertId: string
  alertName: string // user-supplied text — treat as untrusted display text
  ticker: string
  type: AlertType
  metricName: string | null
  eventType: AlertEventType | null
  observedValue: number | null
  thresholdValueAtFire: number | null
  firedForPeriod: string | null
  status: AlertFireStatus
  // Human-readable diagnostic of the most recent delivery attempt's problem
  // (server English, ≤500 chars, "; "-joined when multi-part). Display
  // verbatim, never parse. Non-null on a Sent row = partial delivery (one
  // channel worked, another didn't) — lastError != null does NOT imply Failed.
  lastError: string | null
  triggeredAt: string
}

// GET /alerts/fires?page=&limit= — page is 1-based; out-of-range numbers are
// clamped server-side (page ≥ 1, 1 ≤ limit ≤ 100), never rejected.
export interface AlertFiresPage {
  totalCount: number
  items: AlertFireDto[]
}
