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
