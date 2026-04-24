<template>
  <div class="flex items-center gap-2">
    <UPopover
      v-model:open="isPopoverOpen"
      mode="click"
      :content="{ align: 'start' }"
    >
      <button
        class="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer transition-colors"
        :class="selectedWatchlistIds.size > 0
          ? 'bg-primary-500/10 text-primary-500'
          : 'bg-elevated text-muted hover:text-highlighted'"
      >
        <UIcon
          name="i-lucide-bookmark"
          class="size-3.5"
        />
        <span>
          {{ selectedWatchlistIds.size > 0
            ? $t('calendar.watchlistFilter.active', { n: selectedWatchlistIds.size })
            : $t('calendar.watchlistFilter.label') }}
        </span>
        <UIcon
          name="i-lucide-chevron-down"
          class="size-3.5"
        />
      </button>
      <template #content>
        <div class="p-2 min-w-[240px] max-w-[320px]">
          <p class="px-3 py-2 text-xs font-medium text-dimmed uppercase tracking-wider">
            {{ $t('calendar.watchlistFilter.title') }}
          </p>
          <div
            v-if="watchlists.length === 0"
            class="px-3 py-4 text-xs text-muted text-center"
          >
            {{ $t('calendar.watchlistFilter.empty') }}
          </div>
          <ul
            v-else
            class="max-h-[320px] overflow-y-auto"
          >
            <li
              v-for="watchlist in watchlists"
              :key="watchlist.id"
            >
              <button
                class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md hover:bg-accented text-left cursor-pointer"
                @click="toggleWatchlistInFilter(watchlist.id)"
              >
                <span
                  class="truncate text-sm"
                  :class="selectedWatchlistIds.has(watchlist.id)
                    ? 'text-highlighted font-medium'
                    : 'text-muted'"
                >
                  {{ watchlist.name }}
                </span>
                <UIcon
                  v-if="selectedWatchlistIds.has(watchlist.id)"
                  name="i-lucide-check"
                  class="size-4 text-primary-500 shrink-0"
                />
              </button>
            </li>
          </ul>
          <template v-if="selectedWatchlistIds.size > 0">
            <div class="my-1 border-t border-[var(--ui-border-muted)]" />
            <button
              class="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accented text-sm text-muted hover:text-highlighted cursor-pointer"
              @click="clearWatchlistFilter"
            >
              <UIcon
                name="i-lucide-x"
                class="size-4"
              />
              {{ $t('calendar.watchlistFilter.clear') }}
            </button>
          </template>
        </div>
      </template>
    </UPopover>
    <UTooltip :text="$t('calendar.watchlistFilter.help')">
      <UIcon
        name="i-lucide-info"
        class="size-3.5 text-dimmed cursor-help"
      />
    </UTooltip>
  </div>
</template>

<script setup lang="ts">
const SELECTED_WATCHLIST_IDS_STORAGE_KEY = 'marketpal-calendar-filter-watchlist-ids'

const emit = defineEmits<{
  change: [payload: { tickers: Set<string>, hasSelection: boolean }]
}>()

const { list: watchlists, fetchAll: fetchAllWatchlists } = useWatchlists()

const selectedWatchlistIds = ref<Set<string>>(new Set())
const { tickersUnion, ensureSelectedTickersLoaded } = useWatchlistTickersUnion(selectedWatchlistIds)

const isPopoverOpen = ref(false)

function readStoredSelectionOrNull(): Set<string> | null {
  if (!import.meta.client) return null
  const storedSelection = localStorage.getItem(SELECTED_WATCHLIST_IDS_STORAGE_KEY)
  if (storedSelection === null) return null
  try {
    const parsedIds = JSON.parse(storedSelection) as unknown
    if (Array.isArray(parsedIds)) {
      return new Set(parsedIds.filter(id => typeof id === 'string'))
    }
  } catch {
    /* ignore malformed storage */
  }
  return null
}

function persistSelectionToStorage() {
  if (!import.meta.client) return
  localStorage.setItem(
    SELECTED_WATCHLIST_IDS_STORAGE_KEY,
    JSON.stringify([...selectedWatchlistIds.value]),
  )
}

function emitCurrentChange() {
  emit('change', {
    tickers: new Set(tickersUnion.value),
    hasSelection: selectedWatchlistIds.value.size > 0,
  })
}

async function initializeFilter() {
  await fetchAllWatchlists()
  const existingWatchlistIds = new Set(watchlists.value.map(watchlist => watchlist.id))
  const storedSelection = readStoredSelectionOrNull()

  if (storedSelection === null) {
    // First visit — default to all user's watchlists selected.
    selectedWatchlistIds.value = new Set(existingWatchlistIds)
    persistSelectionToStorage()
  } else {
    const prunedSelection = new Set<string>()
    for (const watchlistId of storedSelection) {
      if (existingWatchlistIds.has(watchlistId)) prunedSelection.add(watchlistId)
    }
    selectedWatchlistIds.value = prunedSelection
    if (prunedSelection.size !== storedSelection.size) persistSelectionToStorage()
  }

  await ensureSelectedTickersLoaded()
  emitCurrentChange()
}

if (import.meta.client) initializeFilter()

async function toggleWatchlistInFilter(watchlistId: string) {
  const updatedSelection = new Set(selectedWatchlistIds.value)
  if (updatedSelection.has(watchlistId)) updatedSelection.delete(watchlistId)
  else updatedSelection.add(watchlistId)
  selectedWatchlistIds.value = updatedSelection
  persistSelectionToStorage()
  await ensureSelectedTickersLoaded()
  emitCurrentChange()
}

function clearWatchlistFilter() {
  selectedWatchlistIds.value = new Set()
  persistSelectionToStorage()
  isPopoverOpen.value = false
  emitCurrentChange()
}
</script>
