// GET /stocks/search?query={query}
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

// GET /stocks/{ticker}/income-statements?period={period}&limit={limit}
export interface IncomeStatement {
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string
  revenue: number
  costOfRevenue: number
  grossProfit: number
  researchAndDevelopmentExpenses: number
  generalAndAdministrativeExpenses: number
  sellingAndMarketingExpenses: number
  sellingGeneralAndAdministrativeExpenses: number
  otherExpenses: number
  operatingExpenses: number
  costAndExpenses: number
  netInterestIncome: number
  interestIncome: number
  interestExpense: number
  depreciationAndAmortization: number
  ebitda: number
  ebit: number
  nonOperatingIncomeExcludingInterest: number
  operatingIncome: number
  totalOtherIncomeExpensesNet: number
  incomeBeforeTax: number
  incomeTaxExpense: number
  netIncomeFromContinuingOperations: number
  netIncomeFromDiscontinuedOperations: number
  otherAdjustmentsToNetIncome: number
  netIncome: number
  netIncomeDeductions: number
  bottomLineNetIncome: number
  eps: number
  epsDiluted: number
  weightedAverageShsOut: number
  weightedAverageShsOutDil: number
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

// GET /stocks/{ticker}/balance-sheets?period={period}&limit={limit}
export interface BalanceSheet {
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string
  cashAndCashEquivalents: number
  shortTermInvestments: number
  cashAndShortTermInvestments: number
  netReceivables: number
  accountsReceivables: number
  otherReceivables: number
  inventory: number
  prepaids: number
  otherCurrentAssets: number
  totalCurrentAssets: number
  propertyPlantEquipmentNet: number
  goodwill: number
  intangibleAssets: number
  goodwillAndIntangibleAssets: number
  longTermInvestments: number
  taxAssets: number
  otherNonCurrentAssets: number
  totalNonCurrentAssets: number
  otherAssets: number
  totalAssets: number
  totalPayables: number
  accountPayables: number
  otherPayables: number
  accruedExpenses: number
  shortTermDebt: number
  capitalLeaseObligationsCurrent: number
  taxPayables: number
  deferredRevenue: number
  otherCurrentLiabilities: number
  totalCurrentLiabilities: number
  longTermDebt: number
  capitalLeaseObligationsNonCurrent: number
  deferredRevenueNonCurrent: number
  deferredTaxLiabilitiesNonCurrent: number
  otherNonCurrentLiabilities: number
  totalNonCurrentLiabilities: number
  otherLiabilities: number
  capitalLeaseObligations: number
  totalLiabilities: number
  treasuryStock: number
  preferredStock: number
  commonStock: number
  retainedEarnings: number
  additionalPaidInCapital: number
  accumulatedOtherComprehensiveIncomeLoss: number
  otherTotalStockholdersEquity: number
  totalStockholdersEquity: number
  totalEquity: number
  minorityInterest: number
  totalLiabilitiesAndTotalEquity: number
  totalInvestments: number
  totalDebt: number
  netDebt: number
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

// GET /stocks/{ticker}/cash-flow-statements?period={period}&limit={limit}
export interface CashFlowStatement {
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string
  netIncome: number
  depreciationAndAmortization: number
  deferredIncomeTax: number
  stockBasedCompensation: number
  changeInWorkingCapital: number
  accountsReceivables: number
  inventory: number
  accountsPayables: number
  otherWorkingCapital: number
  otherNonCashItems: number
  netCashProvidedByOperatingActivities: number
  investmentsInPropertyPlantAndEquipment: number
  acquisitionsNet: number
  purchasesOfInvestments: number
  salesMaturitiesOfInvestments: number
  otherInvestingActivities: number
  netCashProvidedByInvestingActivities: number
  netDebtIssuance: number
  longTermNetDebtIssuance: number
  shortTermNetDebtIssuance: number
  netStockIssuance: number
  netCommonStockIssuance: number
  commonStockIssuance: number
  commonStockRepurchased: number
  netPreferredStockIssuance: number
  netDividendsPaid: number
  commonDividendsPaid: number
  preferredDividendsPaid: number
  otherFinancingActivities: number
  netCashProvidedByFinancingActivities: number
  effectOfForexChangesOnCash: number
  netChangeInCash: number
  cashAtEndOfPeriod: number
  cashAtBeginningOfPeriod: number
  operatingCashFlow: number
  capitalExpenditure: number
  freeCashFlow: number
  incomeTaxesPaid: number
  interestPaid: number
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

// GET /stocks/{ticker}/key-metrics?period={period}&limit={limit}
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

// GET /stocks/{ticker}/key-metrics-ttm
export interface KeyMetricsTtm {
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
}

// GET /stocks/{ticker}/ratios?period={period}&limit={limit}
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

// GET /stocks/{ticker}/ratios-ttm
export interface RatiosTtm {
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
  forwardPriceToEarningsGrowthRatio: number | null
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
  dividendPerShare: number | null
  // Per-share
  enterpriseValue: number | null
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
}

// GET /stocks/{ticker}/revenue-product-segmentation?period={period}&limit={limit}
export interface RevenueProductSegmentation {
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string | null
  segments: Record<string, number>
}

// GET /stocks/{ticker}/revenue-geographic-segmentation?period={period}&limit={limit}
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

// GET /stocks/{ticker}/analyst-estimates?period={period}&limit={limit}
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

// GET /earnings-calendar?from={from}&to={to}&limit={limit}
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
  discordId: string
  username: string
  globalName: string | null
  avatarUrl: string | null
  tier: string
}

// GET /auth/me
export interface CurrentUser {
  id: string
  discordId: string
  username: string
  globalName: string | null
  avatarUrl: string | null
  tier: string
}

// GET /watchlist
export interface Watchlist {
  id: string
  name: string
  createdAt: string
}

// POST /watchlist → request body
export interface CreateWatchlistRequest {
  name: string
}

// POST /watchlist → response body (201 Created)
export interface CreateWatchlistResponse {
  id: string
}

// PATCH /watchlist/{id} → request body (204 No Content on success)
export interface RenameWatchlistRequest {
  name: string
}

// DELETE /watchlist/{id} → 204 No Content, no response body

// GET /watchlist/{id}/stocks → string[] (list of tickers in UPPER case)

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
