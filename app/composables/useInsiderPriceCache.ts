import { DateTime } from 'luxon'
import type { HistoricalPrice } from '~/types/api-models'

// Per-trade display window around an insider transaction date.
const WINDOW_DAYS_BEFORE = 90
const WINDOW_DAYS_AFTER = 30

export interface PricePoint {
  date: string // ISO date (YYYY-MM-DD)
  price: number
}

interface TickerPriceCache {
  from: string // ISO date — cached range start
  to: string // ISO date — cached range end
  points: PricePoint[]
  status: 'pending' | 'success' | 'error'
}

// In-flight fetches keyed by ticker, used to dedupe the concurrent requests that
// fire when several insider cards of the same ticker mount together. Module-level
// is safe here: the insider dashboard is client-only, so there is no SSR
// cross-request leakage (unlike the reactive cache, which lives in useState).
const inFlightByTicker = new Map<string, Promise<void>>()

// Shared price-history cache for the insider trade charts. Fetches one
// historical-price range per ticker (lazily widened to cover every requested
// trade window) so repeated/clustered trades — and re-scrolling — reuse a single
// FMP-backed call instead of re-fetching per card.
export function useInsiderPriceCache() {
  const { $api } = useNuxtApp()

  const cache = useState<Record<string, TickerPriceCache>>(
    'insider-price-cache',
    () => ({}),
  )

  // Desired [from, to] window around a single trade's anchor date.
  function windowFor(anchorDateISO: string) {
    const anchor = DateTime.fromISO(anchorDateISO)
    const from = anchor.minus({ days: WINDOW_DAYS_BEFORE }).toISODate() ?? ''
    const after = anchor.plus({ days: WINDOW_DAYS_AFTER })
    const to = DateTime.min(DateTime.now(), after).toISODate() ?? ''
    return { from, to }
  }

  // ISO dates sort lexicographically, so plain string compare is a valid range
  // containment check.
  function covers(entry: TickerPriceCache | undefined, from: string, to: string) {
    return !!entry && entry.status === 'success' && entry.from <= from && entry.to >= to
  }

  async function fetchRange(ticker: string, from: string, to: string) {
    cache.value = {
      ...cache.value,
      [ticker]: { from, to, points: cache.value[ticker]?.points ?? [], status: 'pending' },
    }
    try {
      const data = await $api<HistoricalPrice[]>(`/stocks/${ticker}/historical-price`, {
        query: { from, to },
      })
      const points: PricePoint[] = [...(data ?? [])]
        .map(point => ({
          date: DateTime.fromISO(point.date).toISODate() ?? point.date,
          price: point.price,
        }))
        .sort((first, second) => first.date.localeCompare(second.date))
      cache.value = { ...cache.value, [ticker]: { from, to, points, status: 'success' } }
    } catch {
      cache.value = {
        ...cache.value,
        [ticker]: { from, to, points: cache.value[ticker]?.points ?? [], status: 'error' },
      }
    }
  }

  // Ensure the cached range for `ticker` covers the window around `anchorDateISO`.
  // Reuses a covering range, dedupes concurrent fetches, and otherwise fetches the
  // union of the existing and the newly requested range (one call per ticker for
  // clustered trades).
  async function ensureRange(ticker: string, anchorDateISO: string) {
    const { from, to } = windowFor(anchorDateISO)
    if (!from || !to) return
    if (covers(cache.value[ticker], from, to)) return

    const inFlight = inFlightByTicker.get(ticker)
    if (inFlight) {
      await inFlight
      if (covers(cache.value[ticker], from, to)) return
    }

    const existing = cache.value[ticker]
    const unionFrom = existing && existing.from < from ? existing.from : from
    const unionTo = existing && existing.to > to ? existing.to : to

    const promise = fetchRange(ticker, unionFrom, unionTo)
    inFlightByTicker.set(ticker, promise)
    try {
      await promise
    } finally {
      inFlightByTicker.delete(ticker)
    }
  }

  function pointsFor(ticker: string): PricePoint[] {
    return cache.value[ticker]?.points ?? []
  }

  function statusFor(ticker: string): 'idle' | 'pending' | 'success' | 'error' {
    return cache.value[ticker]?.status ?? 'idle'
  }

  return { ensureRange, pointsFor, statusFor }
}
