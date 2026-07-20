import type { NotableInvestorDetail, Quarter } from '~/types/api-models'

// Detail of a single notable investor + the list of quarters we have data for.
// The detail response embeds `latestSnapshot` (top 20 positions + full sectors),
// which the hero, sector allocation and Top 5 reuse without an extra request.
// The quarters list drives the portfolio table's quarter switcher.
// Client-only (server: false) and gated upstream — only mounted for premium users.
export function useNotableInvestor(slug: Ref<string>) {
  const {
    data: detail,
    status: detailStatus,
    error: detailError,
    refresh: refreshDetail,
  } = useLazyAPI<NotableInvestorDetail>(
    () => `/notable-investors/${slug.value}`,
    { server: false },
  )

  const { data: quarters } = useLazyAPI<Quarter[]>(
    () => `/notable-investors/${slug.value}/quarters`,
    { server: false },
  )

  return {
    detail,
    detailStatus,
    detailError,
    refreshDetail,
    quarters,
  }
}
