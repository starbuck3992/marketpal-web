import { DateTime } from 'luxon'

export function useTimeAgo() {
  const { locale } = useI18n()

  function formatTimeAgo(dateStr: string): string {
    return DateTime.fromISO(dateStr).setLocale(locale.value).toRelative() || ''
  }

  return { formatTimeAgo }
}
