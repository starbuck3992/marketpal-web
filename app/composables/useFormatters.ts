import { DateTime } from 'luxon'

export function useFormatters() {
  const { locale } = useI18n()

  const loc = computed(() => locale.value.replace('_', '-'))

  function formatPrice(price: number | null, currency = 'USD') {
    if (price == null) return '--'
    return new Intl.NumberFormat(loc.value, { style: 'currency', currency }).format(Number(price))
  }

  function formatChange(change: number | null) {
    if (change == null) return '--'
    const n = Number(change)
    const formatted = new Intl.NumberFormat(loc.value, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Math.abs(n))
    return (n >= 0 ? '+' : '-') + formatted
  }

  function formatPct(pct: number | null) {
    if (pct == null) return '--'
    const n = Number(pct)
    const formatted = new Intl.NumberFormat(loc.value, {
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
    return new Intl.NumberFormat(loc.value, opts).format(Number(value))
  }

  function formatInteger(value: number | null) {
    if (value == null) return '--'
    return new Intl.NumberFormat(loc.value, { maximumFractionDigits: 0 }).format(Number(value))
  }

  function formatDate(
    dateStr: string | null,
    opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' },
  ) {
    if (dateStr == null) return '--'
    return DateTime.fromISO(dateStr).setLocale(loc.value).toLocaleString(opts)
  }

  return { formatPrice, formatChange, formatPct, formatCompact, formatInteger, formatDate }
}
