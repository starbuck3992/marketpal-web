import { DateTime } from 'luxon'

export function useTimeAgo() {
  // Relative times always render in English ("2 days ago"), like the rest of
  // the app's numeric/date output.
  function formatTimeAgo(dateStr: string): string {
    return DateTime.fromISO(dateStr).setLocale('en-US').toRelative() || ''
  }

  return { formatTimeAgo }
}
