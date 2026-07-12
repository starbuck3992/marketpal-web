export type DashboardReadKind = 'earnings' | 'insider' | 'filings'

interface DashboardReadResponse {
  count: number
}

// Any dashboard row or highlight item with a per-row read flag.
interface ReadableDashboardItem {
  id: string
  isRead: boolean
}

// Per-user read-state for one dashboard section (earnings, insider or 13F
// filings). POST
// /dashboard/{kind}/read marks the given ids read; DELETE marks them unread
// (body `{ ids }`, max 500 server-side, → `{ count }`). Read state is per-row,
// keyed by the item id.
export function useDashboardRead(kind: DashboardReadKind) {
  const { $api } = useNuxtApp()

  function markRead(ids: string[]) {
    return $api<DashboardReadResponse>(`/dashboard/${kind}/read`, {
      method: 'POST',
      body: { ids },
    })
  }

  function markUnread(ids: string[]) {
    return $api<DashboardReadResponse>(`/dashboard/${kind}/read`, {
      method: 'DELETE',
      body: { ids },
    })
  }

  // Optimistically flip one item's read state and persist it; revert on failure.
  // Shared by the paged cards and the overview highlight strips.
  async function toggleRead(item: ReadableDashboardItem) {
    const next = !item.isRead
    item.isRead = next
    try {
      await (next ? markRead([item.id]) : markUnread([item.id]))
    } catch {
      item.isRead = !next
    }
  }

  // Mark an item read when it's opened (idempotent — no-op if already read).
  // Optimistic; revert on failure.
  async function markReadOnOpen(item: ReadableDashboardItem) {
    if (item.isRead) return
    item.isRead = true
    try {
      await markRead([item.id])
    } catch {
      item.isRead = false
    }
  }

  return { markRead, markUnread, toggleRead, markReadOnOpen }
}
