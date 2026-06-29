import { DateTime } from 'luxon'

export function useFormatters() {
  // Numbers and dates always render in English (en-US) regardless of the
  // report-language preference — financial output stays in one canonical format
  // (no "mld."/"mil.", dot decimal separator, worded English dates).
  const loc = 'en-US'

  function formatPrice(price: number | null, currency?: string) {
    if (price == null || !currency) return '--'
    return new Intl.NumberFormat(loc, { style: 'currency', currency }).format(Number(price))
  }

  function formatChange(change: number | null) {
    if (change == null) return '--'
    const n = Number(change)
    const formatted = new Intl.NumberFormat(loc, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(n))
    return (n >= 0 ? '+' : '-') + formatted
  }

  function formatPct(pct: number | null) {
    if (pct == null) return '--'
    const n = Number(pct)
    const formatted = new Intl.NumberFormat(loc, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(n))
    return (n >= 0 ? '+' : '-') + formatted + '%'
  }

  function formatCompact(value: number | null, currency?: string) {
    if (value == null) return '--'
    const opts: Intl.NumberFormatOptions = { notation: 'compact', maximumFractionDigits: 1 }
    if (currency) {
      opts.style = 'currency'
      opts.currency = currency
    }
    return new Intl.NumberFormat(loc, opts).format(Number(value))
  }

  function formatInteger(value: number | null) {
    if (value == null) return '--'
    return new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(Number(value))
  }

  function formatDate(
    dateStr: string | null,
    opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
  ) {
    if (dateStr == null) return '--'
    return DateTime.fromISO(dateStr).setLocale(loc).toLocaleString(opts)
  }

  function formatRatio(value: number | null, decimals = 2) {
    if (value == null) return '--'
    return new Intl.NumberFormat(loc, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number(value))
  }

  function formatPercent(value: number | null, decimals = 1) {
    if (value == null) return '--'
    return new Intl.NumberFormat(loc, {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number(value)) + '%'
  }

  function formatDays(value: number | null) {
    if (value == null) return '--'
    return new Intl.NumberFormat(loc, { maximumFractionDigits: 0 }).format(Number(value)) + 'd'
  }

  function czPlural(n: number, one: string, few: string, many: string) {
    if (n === 1) return one
    if (n >= 2 && n <= 4) return few
    return many
  }

  return {
    formatPrice,
    formatChange,
    formatPct,
    formatCompact,
    formatInteger,
    formatDate,
    formatRatio,
    formatPercent,
    formatDays,
    czPlural,
  }
}
