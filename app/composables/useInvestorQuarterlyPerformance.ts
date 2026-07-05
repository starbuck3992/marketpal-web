import type { QuarterlyPerformance, QuarterlyPerformancePoint } from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

// Deterministic pseudo-random stream seeded by the slug, so every investor
// gets a distinct-but-stable demo series (no flicker between renders).
function seededRandom(seed: number) {
  let state = seed || 1
  return () => {
    state = (state * 1103515245 + 12345) % 2147483648
    return state / 2147483648
  }
}

function mockQuarterly(slug: string): QuarterlyPerformancePoint[] {
  const seed = [...slug].reduce((acc, ch) => acc + ch.charCodeAt(0), 0)
  const rand = seededRandom(seed)

  const now = new Date()
  let year = now.getFullYear()
  let quarter = Math.floor(now.getMonth() / 3) + 1

  const points: QuarterlyPerformancePoint[] = []
  for (let i = 0; i < 12; i++) {
    // Plausible quarterly moves: S&P roughly -8..+10%, investor around it.
    const spy = Math.round((rand() * 18 - 8) * 10) / 10
    const investor = Math.round((spy + (rand() * 14 - 6)) * 10) / 10
    points.unshift({
      year,
      quarter,
      label: `Q${quarter} ${year}`,
      returnPct: investor,
      spyReturnPct: spy,
    })
    quarter -= 1
    if (quarter < 1) {
      quarter = 4
      year -= 1
    }
  }
  return points
}

/**
 * Per-quarter investor returns vs the S&P 500, backed by the BE-PENDING
 * GET /investors/{slug}/performance/quarterly. While the endpoint doesn't
 * exist (404) or returns nothing, a deterministic, slug-seeded DEMO series is
 * substituted so the chart is demoable — flagged via `usingMock` (the UI shows
 * a "Demo data" badge). Real data replaces it automatically once BE ships.
 */
export function useInvestorQuarterlyPerformance(slug: Ref<string>) {
  const { $api } = useNuxtApp()

  const realPoints = ref<QuarterlyPerformancePoint[]>([])
  const status = ref<FetchStatus>('idle')

  const usingMock = computed(() => realPoints.value.length === 0)
  const points = computed(() =>
    usingMock.value ? mockQuarterly(slug.value) : realPoints.value,
  )

  // Drop out-of-order responses during rapid navigation between investors.
  let requestId = 0

  async function fetchQuarterly() {
    // JWT-only endpoint; skip the wasted server-render request.
    if (import.meta.server) return
    if (!slug.value) return
    const id = ++requestId
    status.value = 'pending'
    try {
      const res = await $api<QuarterlyPerformance>(
        `/investors/${slug.value}/performance/quarterly`,
      )
      if (id !== requestId) return
      realPoints.value = res.points ?? []
      status.value = 'success'
    } catch {
      if (id !== requestId) return
      realPoints.value = []
      status.value = 'success' // BE-pending 404 is the expected steady state
    }
  }

  watch(slug, fetchQuarterly, { immediate: true })

  return { points, usingMock, status, refresh: fetchQuarterly }
}
