// ============================================
// MarketPal API Response Models
// Auto-generate: see docs/api-models.md
// ============================================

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
  // Quote
  price: number | null
  change: number | null
  changePct: number | null
  marketCap: number | null
  // Profile
  description: string | null
  descriptionCs: string | null
  ceo: string | null
  website: string | null
  employees: number | null
}

// GET /stocks/{ticker}/income-statements?period={period}&limit={limit}
export interface IncomeStatement {
  // Metadata
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string
  // Revenue & costs
  revenue: number
  costOfRevenue: number
  grossProfit: number
  // Operating expenses
  researchAndDevelopmentExpenses: number
  generalAndAdministrativeExpenses: number
  sellingAndMarketingExpenses: number
  sellingGeneralAndAdministrativeExpenses: number
  otherExpenses: number
  operatingExpenses: number
  costAndExpenses: number
  // Interest
  netInterestIncome: number
  interestIncome: number
  interestExpense: number
  // Earnings metrics
  depreciationAndAmortization: number
  ebitda: number
  ebit: number
  // Operating & non-operating income
  nonOperatingIncomeExcludingInterest: number
  operatingIncome: number
  totalOtherIncomeExpensesNet: number
  // Tax & net income
  incomeBeforeTax: number
  incomeTaxExpense: number
  netIncomeFromContinuingOperations: number
  netIncomeFromDiscontinuedOperations: number
  otherAdjustmentsToNetIncome: number
  netIncome: number
  netIncomeDeductions: number
  bottomLineNetIncome: number
  // Per-share data
  eps: number
  epsDiluted: number
  weightedAverageShsOut: number
  weightedAverageShsOutDil: number
}

// GET /stocks/{ticker}/balance-sheets?period={period}&limit={limit}
export interface BalanceSheet {
  // Metadata
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string
  // Current assets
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
  // Non-current assets
  propertyPlantEquipmentNet: number
  goodwill: number
  intangibleAssets: number
  goodwillAndIntangibleAssets: number
  longTermInvestments: number
  taxAssets: number
  otherNonCurrentAssets: number
  totalNonCurrentAssets: number
  // Total assets
  otherAssets: number
  totalAssets: number
  // Current liabilities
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
  // Non-current liabilities
  longTermDebt: number
  capitalLeaseObligationsNonCurrent: number
  deferredRevenueNonCurrent: number
  deferredTaxLiabilitiesNonCurrent: number
  otherNonCurrentLiabilities: number
  totalNonCurrentLiabilities: number
  // Total liabilities
  otherLiabilities: number
  capitalLeaseObligations: number
  totalLiabilities: number
  // Stockholders' equity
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
  // Derived totals
  totalInvestments: number
  totalDebt: number
  netDebt: number
}

// GET /stocks/{ticker}/cash-flow-statements?period={period}&limit={limit}
export interface CashFlowStatement {
  // Metadata
  date: string
  period: string
  fiscalYear: number
  reportedCurrency: string
  // Operating activities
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
  // Investing activities
  investmentsInPropertyPlantAndEquipment: number
  acquisitionsNet: number
  purchasesOfInvestments: number
  salesMaturitiesOfInvestments: number
  otherInvestingActivities: number
  netCashProvidedByInvestingActivities: number
  // Financing activities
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
  // Cash summary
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

// GET /stocks/{ticker}/key-metrics-ttm
export interface KeyMetricsTtm {
  // Per-share metrics
  revenuePerShare: number | null
  netIncomePerShare: number | null
  operatingCashFlowPerShare: number | null
  freeCashFlowPerShare: number | null
  cashPerShare: number | null
  bookValuePerShare: number | null
  tangibleBookValuePerShare: number | null
  shareholdersEquityPerShare: number | null
  interestDebtPerShare: number | null
  capexPerShare: number | null
  // Valuation ratios
  peRatio: number | null
  priceToSalesRatio: number | null
  pbRatio: number | null
  ptbRatio: number | null
  evToSales: number | null
  enterpriseValueOverEbitda: number | null
  evToOperatingCashFlow: number | null
  evToFreeCashFlow: number | null
  pocfRatio: number | null
  pfcfRatio: number | null
  // Yield & payout
  earningsYield: number | null
  freeCashFlowYield: number | null
  dividendYield: number | null
  payoutRatio: number | null
  // Profitability & quality
  roic: number | null
  returnOnTangibleAssets: number | null
  roe: number | null
  incomeQuality: number | null
  // Leverage & liquidity
  debtToEquity: number | null
  debtToAssets: number | null
  netDebtToEbitda: number | null
  currentRatio: number | null
  interestCoverage: number | null
  // Efficiency / turnover
  daysSalesOutstanding: number | null
  daysPayablesOutstanding: number | null
  daysOfInventoryOnHand: number | null
  receivablesTurnover: number | null
  payablesTurnover: number | null
  inventoryTurnover: number | null
  // Absolute value metrics
  marketCap: number | null
  enterpriseValue: number | null
  workingCapital: number | null
  tangibleAssetValue: number | null
  netCurrentAssetValue: number | null
  grahamNumber: number | null
  grahamNetNet: number | null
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

// GET /stocks/{ticker}/insider-trading?limit={limit}&page={page}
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
