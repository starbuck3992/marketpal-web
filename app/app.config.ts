export default defineAppConfig({
  ui: {
    colors: {
      primary: 'primary',
      success: 'success',
      warning: 'warning',
      error: 'error',
      neutral: 'zinc',
    },
  },
  auth: {
    callbackPath: 'auth/callback',
  },
  finance: {
    defaultPeriod: 'FY',
    chartRanges: ['3Y', '5Y', '10Y'] as const,
    defaultChartRange: '5Y',
  },
})
