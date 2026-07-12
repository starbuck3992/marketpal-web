import type { InvestorListItem, PagedList } from '~/types/api-models'

export type FetchStatus = 'idle' | 'pending' | 'success' | 'error'

// Sort options exposed in the list UI → Gridify `orderBy` strings.
// Field names must match FilerListGridifyMapper on the BE.
export const INVESTOR_SORTS = [
  { value: 'aum desc', labelKey: 'investors.sort.aumDesc' },
  { value: 'positionsCount desc', labelKey: 'investors.sort.positionsDesc' },
  { value: 'perf1y desc', labelKey: 'investors.sort.perf1yDesc' },
  { value: 'name asc', labelKey: 'investors.sort.nameAsc' },
] as const

const DEFAULT_PAGE_SIZE = 24

/**
 * Toggle a Gridify `orderBy` string for a clicked column header.
 * First click on a field sorts desc; clicking the active field flips to asc.
 */
export function toggleOrderBy(current: string, field: string): string {
  const [currentField, currentDir] = current.split(/\s+/)
  if (currentField === field && currentDir !== 'asc') return `${field} asc`
  return `${field} desc`
}

/**
 * Paged investor list backed by GET /investors (Gridify).
 * Client-side only (JWT required); refetches on any param change.
 */
export function useInvestors() {
  const { $api } = useNuxtApp()

  const items = ref<InvestorListItem[]>([])
  const page = ref(1)
  const pageSize = ref(DEFAULT_PAGE_SIZE)
  const totalItems = ref(0)
  const totalPages = ref(0)
  const featured = ref(true)
  const orderBy = ref<string>(INVESTOR_SORTS[0].value)
  const search = ref('')
  const status = ref<FetchStatus>('idle')

  // Drop out-of-order responses (fast typing in search, rapid paging).
  let requestId = 0

  async function fetchPage() {
    const id = ++requestId
    status.value = 'pending'
    try {
      const builder = new GridifyQueryBuilder()
        .setPage(page.value)
        .setPageSize(pageSize.value)

      // Contains-search on the person's display name ("Larry Robbins") OR the fund
      // name ("Glenview Capital"); the builder handles operator escaping.
      // caseSensitive=false → Gridify's `/i` flag so "buffett" matches "Buffett".
      const term = search.value.trim()
      if (term) {
        builder
          .startGroup()
          .addCondition('investorName', ConditionalOperator.Contains, term, false)
          .or()
          .addCondition('name', ConditionalOperator.Contains, term, false)
          .endGroup()
      }

      const query = gridifyQuery(builder, {
        featured: featured.value,
        ...(orderBy.value ? { orderBy: orderBy.value } : {}),
      })

      const res = await $api<PagedList<InvestorListItem>>('/investors', { query })
      if (id !== requestId) return
      items.value = res.items ?? []
      totalItems.value = res.totalItems ?? 0
      totalPages.value = res.totalPages ?? 0
      page.value = res.page || page.value
      status.value = 'success'
    } catch {
      if (id !== requestId) return
      items.value = []
      status.value = 'error'
    }
  }

  function setSort(value: string) {
    if (orderBy.value === value) return
    orderBy.value = value
    page.value = 1
  }

  function setSearch(value: string) {
    search.value = value
    page.value = 1
  }

  function setPage(value: number) {
    page.value = value
  }

  // Vue batches the multiple ref mutations in setSort/setSearch into a single
  // watcher run, so changing a param + resetting the page fetches only once.
  watch([page, pageSize, featured, orderBy, search], fetchPage)

  onMounted(fetchPage)

  return {
    items,
    page,
    pageSize,
    totalItems,
    totalPages,
    featured,
    orderBy,
    search,
    status,
    fetchPage,
    setSort,
    setSearch,
    setPage,
  }
}
