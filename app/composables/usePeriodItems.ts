import type { FinancialPeriod } from '~/types'

const periodMeta: Record<FinancialPeriod, { i18nKey: string, icon: string }> = {
  FY: { i18nKey: 'stockDetail.period.annual', icon: 'i-lucide-calendar' },
  quarter: { i18nKey: 'stockDetail.period.quarterly', icon: 'i-lucide-calendar-days' },
  Q1: { i18nKey: 'stockDetail.period.q1', icon: 'i-lucide-calendar-days' },
  Q2: { i18nKey: 'stockDetail.period.q2', icon: 'i-lucide-calendar-days' },
  Q3: { i18nKey: 'stockDetail.period.q3', icon: 'i-lucide-calendar-days' },
  Q4: { i18nKey: 'stockDetail.period.q4', icon: 'i-lucide-calendar-days' },
}

export function usePeriodItems() {
  const { t } = useI18n()
  const { finance } = useAppConfig()

  return finance.periods.map((value: FinancialPeriod) => {
    const meta = periodMeta[value]
    return { label: t(meta.i18nKey), value, icon: meta.icon }
  })
}
