// ============================================
// MarketPal API Response Models
// ============================================

// Financial table types (used by FinancialTable component and data composables)
export interface FinancialTableColumn {
  accessorKey: string
  header: string
}

export interface FinancialTableRow {
  metric: string
  _chartData?: { year: string; value: number }[]
  [key: string]: unknown
}

// Financial period types
export type FinancialPeriod = 'FY' | 'quarter'
export const FINANCIAL_PERIODS: readonly FinancialPeriod[] = ['FY', 'quarter'] as const
export const DEFAULT_PERIOD: FinancialPeriod = 'FY'

// GET /stocks/search?query={query}
export interface StockSearchResult {
  id: string;
  ticker: string;
  name: string;
  logoUrl: string | null;
  exchange: string;
  sector: string;
}

// GET /stocks/{ticker}
export interface StockDetail {
  id: string;
  ticker: string;
  name: string;
  exchange: string;
  exchangeFullName: string;
  currency: string;
  sector: string;
  industry: string;
  country: string;
  cik: string | null;
  isin: string | null;
  cusip: string | null;
  logoUrl: string | null;
  isEtf: boolean;
  isAdr: boolean;
  isFund: boolean;
  isActive: boolean;
  // Quote
  price: number | null;
  change: number | null;
  changePct: number | null;
  marketCap: number | null;
  // Profile
  description: string | null;
  ceo: string | null;
  website: string | null;
  employees: number | null;
}

// GET /stocks/{ticker}/income-statements?period={period}&limit={limit}
export interface IncomeStatement {
  // Metadata
  date: string;
  period: string;
  fiscalYear: number;
  reportedCurrency: string;
  // Revenue & costs
  revenue: number;
  costOfRevenue: number;
  grossProfit: number;
  // Operating expenses
  researchAndDevelopmentExpenses: number;
  generalAndAdministrativeExpenses: number;
  sellingAndMarketingExpenses: number;
  sellingGeneralAndAdministrativeExpenses: number;
  otherExpenses: number;
  operatingExpenses: number;
  costAndExpenses: number;
  // Interest
  netInterestIncome: number;
  interestIncome: number;
  interestExpense: number;
  // Earnings metrics
  depreciationAndAmortization: number;
  ebitda: number;
  ebit: number;
  // Operating & non-operating income
  nonOperatingIncomeExcludingInterest: number;
  operatingIncome: number;
  totalOtherIncomeExpensesNet: number;
  // Tax & net income
  incomeBeforeTax: number;
  incomeTaxExpense: number;
  netIncomeFromContinuingOperations: number;
  netIncomeFromDiscontinuedOperations: number;
  otherAdjustmentsToNetIncome: number;
  netIncome: number;
  netIncomeDeductions: number;
  bottomLineNetIncome: number;
  // Per-share data
  eps: number;
  epsDiluted: number;
  weightedAverageShsOut: number;
  weightedAverageShsOutDil: number;
}

// GET /stocks/{ticker}/balance-sheets?period={period}&limit={limit}
export interface BalanceSheet {
  // Metadata
  date: string;
  period: string;
  fiscalYear: number;
  reportedCurrency: string;
  // Current assets
  cashAndCashEquivalents: number;
  shortTermInvestments: number;
  cashAndShortTermInvestments: number;
  netReceivables: number;
  accountsReceivables: number;
  otherReceivables: number;
  inventory: number;
  prepaids: number;
  otherCurrentAssets: number;
  totalCurrentAssets: number;
  // Non-current assets
  propertyPlantEquipmentNet: number;
  goodwill: number;
  intangibleAssets: number;
  goodwillAndIntangibleAssets: number;
  longTermInvestments: number;
  taxAssets: number;
  otherNonCurrentAssets: number;
  totalNonCurrentAssets: number;
  // Total assets
  otherAssets: number;
  totalAssets: number;
  // Current liabilities
  totalPayables: number;
  accountPayables: number;
  otherPayables: number;
  accruedExpenses: number;
  shortTermDebt: number;
  capitalLeaseObligationsCurrent: number;
  taxPayables: number;
  deferredRevenue: number;
  otherCurrentLiabilities: number;
  totalCurrentLiabilities: number;
  // Non-current liabilities
  longTermDebt: number;
  capitalLeaseObligationsNonCurrent: number;
  deferredRevenueNonCurrent: number;
  deferredTaxLiabilitiesNonCurrent: number;
  otherNonCurrentLiabilities: number;
  totalNonCurrentLiabilities: number;
  // Total liabilities
  otherLiabilities: number;
  capitalLeaseObligations: number;
  totalLiabilities: number;
  // Stockholders' equity
  treasuryStock: number;
  preferredStock: number;
  commonStock: number;
  retainedEarnings: number;
  additionalPaidInCapital: number;
  accumulatedOtherComprehensiveIncomeLoss: number;
  otherTotalStockholdersEquity: number;
  totalStockholdersEquity: number;
  totalEquity: number;
  minorityInterest: number;
  totalLiabilitiesAndTotalEquity: number;
  // Derived totals
  totalInvestments: number;
  totalDebt: number;
  netDebt: number;
}

// GET /stocks/{ticker}/cash-flow-statements?period={period}&limit={limit}
export interface CashFlowStatement {
  // Metadata
  date: string;
  period: string;
  fiscalYear: number;
  reportedCurrency: string;
  // Operating activities
  netIncome: number;
  depreciationAndAmortization: number;
  deferredIncomeTax: number;
  stockBasedCompensation: number;
  changeInWorkingCapital: number;
  accountsReceivables: number;
  inventory: number;
  accountsPayables: number;
  otherWorkingCapital: number;
  otherNonCashItems: number;
  netCashProvidedByOperatingActivities: number;
  // Investing activities
  investmentsInPropertyPlantAndEquipment: number;
  acquisitionsNet: number;
  purchasesOfInvestments: number;
  salesMaturitiesOfInvestments: number;
  otherInvestingActivities: number;
  netCashProvidedByInvestingActivities: number;
  // Financing activities
  netDebtIssuance: number;
  longTermNetDebtIssuance: number;
  shortTermNetDebtIssuance: number;
  netStockIssuance: number;
  netCommonStockIssuance: number;
  commonStockIssuance: number;
  commonStockRepurchased: number;
  netPreferredStockIssuance: number;
  netDividendsPaid: number;
  commonDividendsPaid: number;
  preferredDividendsPaid: number;
  otherFinancingActivities: number;
  netCashProvidedByFinancingActivities: number;
  // Cash summary
  effectOfForexChangesOnCash: number;
  netChangeInCash: number;
  cashAtEndOfPeriod: number;
  cashAtBeginningOfPeriod: number;
  operatingCashFlow: number;
  capitalExpenditure: number;
  freeCashFlow: number;
  incomeTaxesPaid: number;
  interestPaid: number;
}
