<template>
  <UPopover
    v-model:open="isPopoverOpen"
    mode="click"
    :content="{ align: 'end' }"
  >
    <button
      :aria-label="isInAnyWatchlist
        ? $t('stockDetail.watchlistPicker.manageLabel')
        : $t('stockDetail.watchlistPicker.addLabel')"
      class="flex items-center justify-center size-9 rounded-lg transition-colors cursor-pointer"
      :class="isInAnyWatchlist
        ? 'text-primary-500 hover:text-primary-600'
        : 'text-dimmed hover:text-muted'"
    >
      <UIcon
        :name="isInAnyWatchlist ? 'i-lucide-bookmark-check' : 'i-lucide-bookmark'"
        class="size-5"
        :class="{ 'fill-current': isInAnyWatchlist }"
      />
    </button>
    <template #content>
      <div class="p-2 min-w-[260px] max-w-[320px]">
        <p class="px-3 py-2 text-xs font-medium text-dimmed uppercase tracking-wider">
          {{ $t('stockDetail.watchlistPicker.title') }}
        </p>

        <div
          v-if="isLoading && watchlists.length === 0"
          class="py-6 flex justify-center"
        >
          <UIcon
            name="i-lucide-loader-2"
            class="size-5 text-primary-500 animate-spin"
          />
        </div>
        <ul
          v-else-if="watchlists.length > 0"
          class="max-h-[320px] overflow-y-auto"
        >
          <li
            v-for="watchlist in watchlists"
            :key="watchlist.id"
          >
            <button
              class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md hover:bg-accented text-left cursor-pointer disabled:opacity-50"
              :disabled="pendingWatchlistId === watchlist.id"
              @click="handleToggleMembership(watchlist.id)"
            >
              <span
                class="truncate text-sm"
                :class="membershipByWatchlistId[watchlist.id]
                  ? 'text-highlighted font-medium'
                  : 'text-muted'"
              >
                {{ watchlist.name }}
              </span>
              <UIcon
                v-if="pendingWatchlistId === watchlist.id"
                name="i-lucide-loader-2"
                class="size-4 text-dimmed animate-spin shrink-0"
              />
              <UIcon
                v-else-if="membershipByWatchlistId[watchlist.id]"
                name="i-lucide-check"
                class="size-4 text-primary-500 shrink-0"
              />
            </button>
          </li>
        </ul>
        <p
          v-else
          class="px-3 py-4 text-xs text-muted text-center"
        >
          {{ $t('stockDetail.watchlistPicker.empty') }}
        </p>

        <div class="my-1 border-t border-[var(--ui-border-muted)]" />

        <button
          class="w-full flex items-center gap-2 px-3 py-2 rounded-md hover:bg-accented text-sm text-muted hover:text-highlighted cursor-pointer"
          @click="openCreateDialog"
        >
          <UIcon
            name="i-lucide-plus"
            class="size-4"
          />
          {{ $t('watchlist.actions.create') }}
        </button>
      </div>
    </template>
  </UPopover>

  <WatchlistNameDialog
    v-model:open="isCreateDialogOpen"
    mode="create"
    :submitting="isCreateSubmitting"
    :error="createErrorMessage"
    @submit="handleCreateAndAddTicker"
  />
</template>

<script setup lang="ts">
const props = defineProps<{
  ticker: string
}>()

const { t } = useI18n()

const tickerRef = computed(() => props.ticker)
const {
  watchlists,
  membershipByWatchlistId,
  isLoading,
  isInAnyWatchlist,
  toggleTickerMembership,
} = useTickerWatchlistMembership(tickerRef)
const { create } = useWatchlists()

const isPopoverOpen = ref(false)
const pendingWatchlistId = ref<string | null>(null)

async function handleToggleMembership(watchlistId: string) {
  pendingWatchlistId.value = watchlistId
  try {
    await toggleTickerMembership(watchlistId)
  } finally {
    pendingWatchlistId.value = null
  }
}

const isCreateDialogOpen = ref(false)
const isCreateSubmitting = ref(false)
const createErrorMessage = ref<string | null>(null)

function openCreateDialog() {
  createErrorMessage.value = null
  isPopoverOpen.value = false
  isCreateDialogOpen.value = true
}

async function handleCreateAndAddTicker(name: string) {
  isCreateSubmitting.value = true
  createErrorMessage.value = null
  try {
    const response = await create(name)
    await toggleTickerMembership(response.id)
    isCreateDialogOpen.value = false
  } catch (caughtError) {
    createErrorMessage.value = translateApiErrorToMessage(caughtError)
  } finally {
    isCreateSubmitting.value = false
  }
}

function translateApiErrorToMessage(caughtError: unknown): string {
  const apiError = caughtError as { response?: { status?: number } }
  if (apiError?.response?.status === 409) return t('watchlist.errors.duplicateName')
  if (apiError?.response?.status === 400) return t('watchlist.errors.invalidName')
  return t('watchlist.errors.generic')
}
</script>
