<template>
  <div class="p-4 sm:p-6">
    <div class="flex items-start justify-between gap-4 mb-4 sm:mb-6">
      <div class="min-w-0 flex-1">
        <WatchlistSelector
          :list="list"
          :selected="selected"
          @select="handleSelectWatchlist"
          @create="openCreateDialog"
        />
        <p class="text-sm text-muted mt-1">
          {{ $t('watchlist.subtitle') }}
        </p>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <UButton
          v-if="selected"
          icon="i-lucide-plus"
          color="primary"
          size="sm"
          class="cursor-pointer"
          @click="openAddStockDialog"
        >
          <span class="hidden sm:inline">{{ $t('watchlist.actions.addStocks') }}</span>
        </UButton>

        <ViewToggle
          v-if="selected && tickers.length > 0"
          v-model="viewMode"
          :items="viewToggleItems"
        />

        <UPopover
          v-if="selected"
          mode="click"
          :content="{ align: 'end' }"
        >
          <button class="h-7 w-7 flex items-center justify-center rounded-md text-muted hover:text-highlighted hover:bg-accented transition-colors cursor-pointer">
            <UIcon
              name="i-lucide-more-vertical"
              class="size-4"
            />
          </button>
          <template #content>
            <div class="p-1 min-w-[180px]">
              <button
                class="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accented text-sm text-muted hover:text-highlighted cursor-pointer"
                @click="openRenameDialog"
              >
                <UIcon
                  name="i-lucide-pencil"
                  class="size-4"
                />
                {{ $t('watchlist.actions.rename') }}
              </button>
              <button
                class="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accented text-sm text-error-500 cursor-pointer"
                @click="openDeleteDialog"
              >
                <UIcon
                  name="i-lucide-trash-2"
                  class="size-4"
                />
                {{ $t('watchlist.actions.delete') }}
              </button>
            </div>
          </template>
        </UPopover>
      </div>
    </div>

    <TabSkeleton v-if="watchlistsStatus === 'pending' && list.length === 0" />
    <ErrorState
      v-else-if="watchlistsStatus === 'error'"
      :retry="fetchAll"
    />
    <EmptyState
      v-else-if="list.length === 0"
      :title="$t('watchlist.noLists.title')"
      :description="$t('watchlist.noLists.description')"
      icon="i-lucide-bookmark"
    >
      <UButton
        color="primary"
        icon="i-lucide-plus"
        class="cursor-pointer"
        @click="openCreateDialog"
      >
        {{ $t('watchlist.noLists.cta') }}
      </UButton>
    </EmptyState>
    <TabSkeleton v-else-if="tickersStatus === 'pending'" />
    <ErrorState
      v-else-if="tickersStatus === 'error'"
      :retry="fetchTickers"
    />
    <EmptyState
      v-else-if="tickers.length === 0"
      :title="$t('watchlist.noStocks.title')"
      :description="$t('watchlist.noStocks.description')"
      icon="i-lucide-chart-no-axes-combined"
    >
      <UButton
        color="primary"
        icon="i-lucide-plus"
        class="cursor-pointer"
        @click="openAddStockDialog"
      >
        {{ $t('watchlist.noStocks.cta') }}
      </UButton>
    </EmptyState>
    <div v-else>
      <div
        v-if="viewMode === 'grid'"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <WatchlistCard
          v-for="ticker in tickers"
          :key="ticker"
          :ticker="ticker"
          :detail="quotes[ticker]?.detail ?? null"
          :history="quotes[ticker]?.history ?? []"
          @remove="handleRemoveSingleTicker"
        />
      </div>
      <WatchlistTableView
        v-else
        :tickers="tickers"
        :quotes="quotes"
        @remove="handleRemoveSingleTicker"
      />
    </div>

    <WatchlistNameDialog
      v-model:open="isCreateDialogOpen"
      mode="create"
      :submitting="isCreateSubmitting"
      :error="createErrorMessage"
      @submit="handleCreateWatchlist"
    />
    <WatchlistNameDialog
      v-model:open="isRenameDialogOpen"
      mode="rename"
      :initial-name="selected?.name ?? ''"
      :submitting="isRenameSubmitting"
      :error="renameErrorMessage"
      @submit="handleRenameWatchlist"
    />
    <WatchlistDeleteDialog
      v-if="selected"
      v-model:open="isDeleteDialogOpen"
      :watchlist-name="selected.name"
      :submitting="isDeleteSubmitting"
      @confirm="handleDeleteWatchlist"
    />
    <WatchlistAddStockDialog
      v-model:open="isAddStockDialogOpen"
      :existing-tickers="tickers"
      :submitting="isAddStockSubmitting"
      @submit="handleAddTickersToWatchlist"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const VIEW_MODE_STORAGE_KEY = 'marketpal-watchlist-view-mode'

const { t } = useI18n()
const auth = useAuthStore()

const {
  list,
  selected,
  selectedId,
  status: watchlistsStatus,
  fetchAll,
  select,
  create,
  rename,
  remove,
} = useWatchlists()

const {
  tickers,
  status: tickersStatus,
  fetchTickers,
  addTickers,
  removeTickers,
} = useWatchlistStocks(selectedId)

const tickersRef = computed(() => tickers.value)
const { quotes } = useWatchlistQuotes(tickersRef)

const viewMode = ref<'grid' | 'table'>('grid')

onMounted(() => {
  if (import.meta.client) {
    const storedViewMode = localStorage.getItem(VIEW_MODE_STORAGE_KEY)
    if (storedViewMode === 'table' || storedViewMode === 'grid') viewMode.value = storedViewMode
  }
  if (auth.isAuthenticated) fetchAll()
})

watch(viewMode, (newViewMode) => {
  if (import.meta.client) localStorage.setItem(VIEW_MODE_STORAGE_KEY, newViewMode)
})

const viewToggleItems = computed(() => [
  { label: t('watchlist.view.grid'), value: 'grid', icon: 'i-lucide-layout-grid' },
  { label: t('watchlist.view.table'), value: 'table', icon: 'i-lucide-list' },
])

function handleSelectWatchlist(watchlistId: string) {
  select(watchlistId)
}

// Create watchlist
const isCreateDialogOpen = ref(false)
const isCreateSubmitting = ref(false)
const createErrorMessage = ref<string | null>(null)

function openCreateDialog() {
  createErrorMessage.value = null
  isCreateDialogOpen.value = true
}

async function handleCreateWatchlist(name: string) {
  isCreateSubmitting.value = true
  createErrorMessage.value = null
  try {
    await create(name)
    isCreateDialogOpen.value = false
  } catch (caughtError) {
    createErrorMessage.value = translateApiErrorToMessage(caughtError)
  } finally {
    isCreateSubmitting.value = false
  }
}

// Rename watchlist
const isRenameDialogOpen = ref(false)
const isRenameSubmitting = ref(false)
const renameErrorMessage = ref<string | null>(null)

function openRenameDialog() {
  renameErrorMessage.value = null
  isRenameDialogOpen.value = true
}

async function handleRenameWatchlist(newName: string) {
  if (!selected.value) return
  isRenameSubmitting.value = true
  renameErrorMessage.value = null
  try {
    await rename(selected.value.id, newName)
    isRenameDialogOpen.value = false
  } catch (caughtError) {
    renameErrorMessage.value = translateApiErrorToMessage(caughtError)
  } finally {
    isRenameSubmitting.value = false
  }
}

// Delete watchlist
const isDeleteDialogOpen = ref(false)
const isDeleteSubmitting = ref(false)

function openDeleteDialog() {
  isDeleteDialogOpen.value = true
}

async function handleDeleteWatchlist() {
  if (!selected.value) return
  isDeleteSubmitting.value = true
  try {
    await remove(selected.value.id)
    isDeleteDialogOpen.value = false
  } finally {
    isDeleteSubmitting.value = false
  }
}

// Add tickers
const isAddStockDialogOpen = ref(false)
const isAddStockSubmitting = ref(false)

function openAddStockDialog() {
  isAddStockDialogOpen.value = true
}

async function handleAddTickersToWatchlist(tickersToAdd: string[]) {
  isAddStockSubmitting.value = true
  try {
    await addTickers(tickersToAdd)
    isAddStockDialogOpen.value = false
  } finally {
    isAddStockSubmitting.value = false
  }
}

// Remove single ticker
async function handleRemoveSingleTicker(ticker: string) {
  await removeTickers([ticker])
}

function translateApiErrorToMessage(caughtError: unknown): string {
  const apiError = caughtError as { response?: { status?: number } }
  if (apiError?.response?.status === 409) return t('watchlist.errors.duplicateName')
  if (apiError?.response?.status === 400) return t('watchlist.errors.invalidName')
  return t('watchlist.errors.generic')
}

useSeoMeta({
  title: () => t('watchlist.title'),
  description: () => t('watchlist.subtitle'),
})
</script>
