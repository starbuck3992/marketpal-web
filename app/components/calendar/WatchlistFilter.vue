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
        <div class="p-2 min-w-60 max-w-80">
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
            class="max-h-80 overflow-y-auto"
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
            <div class="my-1 border-t border-muted" />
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
import { useUiSessionStore } from '~/stores/uiSession'

const emit = defineEmits<{
  change: [payload: { tickers: Set<string>, hasSelection: boolean }]
}>()

const uiSession = useUiSessionStore()
const { list: watchlists, fetchAll: fetchAllWatchlists } = useWatchlists()

const selectedWatchlistIds = computed<Set<string>>(
  () => new Set(uiSession.calendarWatchlistFilterIds),
)
const { tickersUnion, ensureSelectedTickersLoaded } = useWatchlistTickersUnion(selectedWatchlistIds)

const isPopoverOpen = ref(false)

function emitCurrentChange() {
  emit('change', {
    tickers: new Set(tickersUnion.value),
    hasSelection: selectedWatchlistIds.value.size > 0,
  })
}

async function initializeFilter() {
  await fetchAllWatchlists()
  const existingWatchlistIds = new Set(watchlists.value.map(watchlist => watchlist.id))

  if (!uiSession.calendarFilterInitialized) {
    // First visit — default to all user's watchlists selected.
    uiSession.setCalendarWatchlistFilter(existingWatchlistIds)
  } else {
    const prunedSelection = uiSession.calendarWatchlistFilterIds.filter(
      watchlistId => existingWatchlistIds.has(watchlistId),
    )
    if (prunedSelection.length !== uiSession.calendarWatchlistFilterIds.length) {
      uiSession.setCalendarWatchlistFilter(prunedSelection)
    }
  }

  await ensureSelectedTickersLoaded()
  emitCurrentChange()
}

if (import.meta.client) initializeFilter()

async function toggleWatchlistInFilter(watchlistId: string) {
  const updatedSelection = new Set(selectedWatchlistIds.value)
  if (updatedSelection.has(watchlistId)) updatedSelection.delete(watchlistId)
  else updatedSelection.add(watchlistId)
  uiSession.setCalendarWatchlistFilter(updatedSelection)
  await ensureSelectedTickersLoaded()
  emitCurrentChange()
}

function clearWatchlistFilter() {
  uiSession.setCalendarWatchlistFilter([])
  isPopoverOpen.value = false
  emitCurrentChange()
}
</script>
