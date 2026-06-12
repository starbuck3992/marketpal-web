<template>
  <div class="p-4 sm:p-6">
    <div class="flex items-center justify-between gap-4">
      <div class="min-w-0 flex-1">
        <WatchlistSelector
          :list="list"
          :selected="selected"
          @select="handleSelectWatchlist"
          @create="openCreateDialog"
        />
      </div>

      <div class="flex items-center gap-2 shrink-0">
        <UPopover
          v-if="selected"
          mode="click"
          :content="{ align: 'end' }"
        >
          <button
            class="h-7 w-7 flex items-center justify-center rounded-md text-muted hover:text-highlighted hover:bg-accented transition-colors cursor-pointer"
          >
            <UIcon
              name="i-lucide-more-vertical"
              class="size-4"
            />
          </button>
          <template #content>
            <div class="p-1 min-w-44">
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
                class="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accented text-sm text-error-600 dark:text-error-400 cursor-pointer"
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
    <p class="text-sm text-muted mt-1 mb-4 sm:mb-6">
      {{ $t('watchlist.subtitle') }}
    </p>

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
      :retry="fetchStocks"
    />

    <div v-else-if="selected">
      <UTabs
        v-model="activeTab"
        :items="tabItems"
        :unmount-on-hide="false"
        variant="link"
        class="w-full"
        :ui="{
          trigger: 'cursor-pointer shrink-0',
          list: 'overflow-x-auto scrollbar-hide flex-nowrap',
        }"
      >
        <template #stocks>
          <div class="space-y-4 pt-2">
            <div
              v-if="tickers.length > 0"
              class="flex flex-wrap items-center justify-end gap-2"
            >
              <UButton
                icon="i-lucide-plus"
                color="primary"
                size="sm"
                class="cursor-pointer"
                @click="openAddStockDialog"
              >
                <span class="hidden sm:inline">{{
                  $t('watchlist.actions.addStocks')
                }}</span>
              </UButton>

              <!-- Tiles view temporarily disabled — the table is the only view for now. -->
              <!-- <ViewToggle v-model="viewMode" :items="viewToggleItems" /> -->
            </div>

            <EmptyState
              v-if="tickers.length === 0"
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

            <!-- Tiles view temporarily disabled — the table is the only view for now.
            <div
              v-else-if="viewMode === 'grid'"
              class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
            >
              <WatchlistCard
                v-for="ticker in tickers"
                :key="ticker"
                :ticker="ticker"
                :summary="quotes[ticker]?.summary ?? null"
                @remove="handleRemoveSingleTicker"
              />
            </div>
            -->

            <WatchlistTableView
              v-else
              :stocks="stocks"
              :quotes="quotes"
              :ttm-by-ticker="ttmByTicker"
              :ttm-status="ttmStatus"
              :update-stock="updateStock"
              @remove="handleRemoveSingleTicker"
            />
          </div>
        </template>

        <template #report>
          <div class="space-y-4 pt-2">
            <WatchlistReportActions
              :report="report"
              :has-tickers="tickers.length > 0"
              :auto-generate="selected?.autoGenerateReport ?? false"
              :auto-generate-updating="isTogglingAutoGenerate"
              @generate="handleGenerateReport"
              @select-report="handleSelectReport"
              @toggle-auto-generate="handleToggleAutoGenerate"
            />

            <WatchlistReportSection :report="report" />
          </div>
        </template>
      </UTabs>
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
// Tiles view temporarily disabled — the table is the only view for now.
// import { useUiSessionStore } from '~/stores/uiSession'

definePageMeta({ layout: 'default' })

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const toast = useToast()
const auth = useAuthStore()
// const uiSession = useUiSessionStore()
const premiumGate = usePremiumGate()

const {
  list,
  selected,
  selectedId,
  status: watchlistsStatus,
  fetchAll,
  select,
  create,
  rename,
  updateAutoGenerate,
  remove,
} = useWatchlists()

const {
  stocks,
  tickers,
  status: tickersStatus,
  fetchStocks,
  addTickers,
  removeTickers,
  updateStock,
} = useWatchlistStocks(selectedId)

const { quotes } = useWatchlistQuotes(tickers)
const { ttmByTicker, status: ttmStatus } = useWatchlistTtm(tickers)

// Tiles view temporarily disabled — the table is the only view for now.
// const viewMode = computed({
//   get: () => uiSession.watchlistViewMode,
//   set: (mode) => uiSession.setWatchlistViewMode(mode),
// })

// ── Tab state — synced with `?tab=` query param ─────────────────
// `stocks` is the default, so we omit the query param for it to keep URLs
// short. Only `?tab=report` appears in the URL.

type WatchlistTab = 'stocks' | 'report'

const activeTab = computed<WatchlistTab>({
  get: () => (route.query.tab === 'report' ? 'report' : 'stocks'),
  set: value => {
    const nextQuery = { ...route.query }
    if (value === 'report') nextQuery.tab = 'report'
    else delete nextQuery.tab
    router.replace({ query: nextQuery })
  },
})

const tabItems = computed(() => [
  {
    label: t('watchlist.tabs.stocks'),
    value: 'stocks',
    slot: 'stocks',
    icon: 'i-lucide-list',
  },
  {
    label: t('watchlist.tabs.report'),
    value: 'report',
    slot: 'report',
    icon: 'i-lucide-newspaper',
  },
])

// ── Report orchestration ────────────────────────────────────────
// The composable instance is created once on the page so both the action bar
// (Generate + history dropdown) and the content area see the same reactive
// state. The Pinia store underneath would deduplicate even if it were called
// twice, but a single instance also dedupes loading flags.

const reportWatchlistId = computed(() => selected.value?.id ?? '')
const autoGenerateReportRef = computed(
  () => selected.value?.autoGenerateReport ?? false,
)
const hasTickersRef = computed(() => tickers.value.length > 0)
const report = useWatchlistReport(reportWatchlistId, {
  autoGenerate: autoGenerateReportRef,
  hasTickers: hasTickersRef,
})

// Lazy-load report history the first time the user switches to the Report
// tab (or arrives via `?tab=report` deep link). `ensureLoaded` is idempotent.
watch(
  [activeTab, reportWatchlistId],
  ([tab, watchlistId]) => {
    if (tab === 'report' && watchlistId) report.ensureLoaded()
  },
  { immediate: true },
)

async function handleGenerateReport() {
  if (!selected.value) return
  // Pre-flight: gate the API call behind a paid plan. Free users never reach
  // the BE — they see the upgrade modal instead.
  if (!premiumGate.requirePremium()) return
  try {
    await report.generate()
    toast.add({
      title: t('watchlist.report.toast.generated'),
      color: 'success',
      icon: 'i-lucide-sparkles',
    })
  } catch {
    toast.add({
      title: t('watchlist.report.errors.generic'),
      color: 'error',
      icon: 'i-lucide-alert-triangle',
    })
  }
}

async function handleSelectReport(reportId: string) {
  await report.selectReport(reportId)
}

const isTogglingAutoGenerate = ref(false)

async function handleToggleAutoGenerate(enabled: boolean) {
  if (!selected.value || isTogglingAutoGenerate.value) return
  // Auto-generate also calls a premium-only generation pipeline. Gate the
  // toggle-on path so free users land on the upgrade modal instead of seeing
  // a silent BE error a few seconds later. Toggling off stays open — no API
  // cost there.
  if (enabled && !premiumGate.requirePremium()) return
  isTogglingAutoGenerate.value = true
  try {
    await updateAutoGenerate(selected.value.id, enabled)
    // Flipping ON triggers the auto-generate path on the next ensureLoaded
    // call. The composable gates further execution if a report already
    // exists for the current Mon-Sun window.
    if (enabled) await report.ensureLoaded()
  } catch {
    toast.add({
      title: t('watchlist.report.errors.toggleFailed'),
      color: 'error',
      icon: 'i-lucide-alert-triangle',
    })
  } finally {
    isTogglingAutoGenerate.value = false
  }
}

onMounted(() => {
  if (auth.isAuthenticated) fetchAll()
})

// Tiles view temporarily disabled — the table is the only view for now.
// const viewToggleItems = computed(() => [
//   {
//     label: t('watchlist.view.grid'),
//     value: 'grid',
//     icon: 'i-lucide-layout-grid',
//   },
//   { label: t('watchlist.view.table'), value: 'table', icon: 'i-lucide-list' },
// ])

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
  if (apiError?.response?.status === 409)
    return t('watchlist.errors.duplicateName')
  if (apiError?.response?.status === 400)
    return t('watchlist.errors.invalidName')
  return t('watchlist.errors.generic')
}

useSeoMeta({
  title: () => t('watchlist.title'),
  description: () => t('watchlist.subtitle'),
})
</script>
