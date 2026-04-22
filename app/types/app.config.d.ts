import type { FinancialPeriod, ChartRange } from '.'

declare module 'nuxt/schema' {
  interface AppConfigInput {
    finance?: {
      periods?: readonly FinancialPeriod[]
      defaultPeriod?: FinancialPeriod
      chartRanges?: readonly ChartRange[]
      defaultChartRange?: ChartRange
    }
    auth?: {
      callbackPath?: string
    }
  }
}

export {}
