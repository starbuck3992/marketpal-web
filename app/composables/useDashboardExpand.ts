// Deep-link handling for the paged dashboard lists: when the overview strip
// links here with `?expandId=<id>`, scroll that card to the centre and briefly
// ring-highlight it. Shared by the earnings + insider lists.
export function useDashboardExpand<T extends { id: string }>(
  prefix: 'earnings' | 'insider',
  expandId: Ref<string | null | undefined>,
  items: Ref<T[]>,
) {
  const highlightedId = ref<string | null>(null)

  function center(element: HTMLElement) {
    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }

  watch(
    () => [expandId.value, items.value] as const,
    ([id]) => {
      if (!id || !items.value.some(item => item.id === id)) return
      nextTick(() => {
        const element = document.getElementById(`${prefix}-${id}`)
        if (!element) return
        center(element)
        // Lazy content (AI accordion, metric grid, price chart) only loads once
        // the card enters the viewport and then grows it, so the initial scroll
        // drifts off-centre — re-centre a couple of times as it settles.
        setTimeout(() => center(element), 350)
        setTimeout(() => center(element), 800)
        highlightedId.value = id
        setTimeout(() => {
          if (highlightedId.value === id) highlightedId.value = null
        }, 2000)
      })
    },
    { immediate: true },
  )

  return { highlightedId }
}
