import type {
  BalanceSheet,
  CashFlowStatement,
  IncomeStatement,
  KeyMetrics,
  Ratios,
  ReportPeriodRequest,
} from '~/types/api-models'
import { REPORT_METRIC_PROPERTIES } from '~/config/reportMetrics'

// The default 10 metrics span these four statement types.
export interface ReportKeyMetricsData {
  income: IncomeStatement | null
  ratios: Ratios | null
  cashFlow: CashFlowStatement | null
  keyMetrics: KeyMetrics | null
}

// The full report adds the balance sheet (five sections total).
export interface ReportFullData extends ReportKeyMetricsData {
  balance: BalanceSheet | null
}

// Orchestrates the report batch calls for one (ticker, fiscalYear, period).
// `loadKeyMetrics` powers the inline card + detail header (4 trimmed calls);
// `loadFull` powers the detail page's 5-section report (5 untrimmed calls).
export function useEarningsReport() {
  const api = useReportApi()

  const keyStatus = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const keyError = ref<unknown>(null)
  const keyMetrics = ref<ReportKeyMetricsData | null>(null)

  const fullStatus = ref<'idle' | 'pending' | 'success' | 'error'>('idle')
  const fullError = ref<unknown>(null)
  const full = ref<ReportFullData | null>(null)

  async function loadKeyMetrics(cell: ReportPeriodRequest) {
    keyStatus.value = 'pending'
    keyError.value = null
    const items = [cell]
    try {
      const [income, ratios, cashFlow, metrics] = await Promise.all([
        api.fetchReport<IncomeStatement>('income-statements', items, REPORT_METRIC_PROPERTIES['income-statements']),
        api.fetchReport<Ratios>('ratios', items, REPORT_METRIC_PROPERTIES.ratios),
        api.fetchReport<CashFlowStatement>('cash-flow-statements', items, REPORT_METRIC_PROPERTIES['cash-flow-statements']),
        api.fetchReport<KeyMetrics>('key-metrics', items, REPORT_METRIC_PROPERTIES['key-metrics']),
      ])
      keyMetrics.value = {
        income: income[0]?.data ?? null,
        ratios: ratios[0]?.data ?? null,
        cashFlow: cashFlow[0]?.data ?? null,
        keyMetrics: metrics[0]?.data ?? null,
      }
      keyStatus.value = 'success'
    } catch (caughtError) {
      keyError.value = caughtError
      keyStatus.value = 'error'
    }
  }

  async function loadFull(cell: ReportPeriodRequest) {
    fullStatus.value = 'pending'
    fullError.value = null
    const items = [cell]
    try {
      // No `properties` → every field populated for each section.
      const [income, balance, cashFlow, metrics, ratios] = await Promise.all([
        api.fetchReport<IncomeStatement>('income-statements', items),
        api.fetchReport<BalanceSheet>('balance-sheets', items),
        api.fetchReport<CashFlowStatement>('cash-flow-statements', items),
        api.fetchReport<KeyMetrics>('key-metrics', items),
        api.fetchReport<Ratios>('ratios', items),
      ])
      full.value = {
        income: income[0]?.data ?? null,
        balance: balance[0]?.data ?? null,
        cashFlow: cashFlow[0]?.data ?? null,
        keyMetrics: metrics[0]?.data ?? null,
        ratios: ratios[0]?.data ?? null,
      }
      fullStatus.value = 'success'
    } catch (caughtError) {
      fullError.value = caughtError
      fullStatus.value = 'error'
    }
  }

  return {
    keyStatus,
    keyError,
    keyMetrics,
    loadKeyMetrics,
    fullStatus,
    fullError,
    full,
    loadFull,
  }
}
