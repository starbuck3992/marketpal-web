<template>
  <UModal
    v-model:open="openModel"
    :title="$t('addStock.title')"
    :ui="{ content: 'max-w-xl' }"
  >
    <template #body>
      <div class="flex flex-col gap-3">
        <UInput
          v-model="searchTerm"
          :placeholder="$t('addStock.searchPlaceholder')"
          icon="i-lucide-search"
          size="lg"
          autofocus
        />

        <div class="max-h-96 overflow-y-auto -mx-2 px-2">
          <template v-if="!searchTerm">
            <p class="py-2 text-xs font-medium text-dimmed uppercase tracking-wider">
              {{ $t('addStock.popular') }}
            </p>
            <button
              v-for="stock in popularStocks"
              :key="stock.id"
              class="w-full flex items-center gap-3 px-2 py-2 rounded-md hover:bg-accented cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              :disabled="isAlreadyAdded(stock.suffix)"
              @click="toggleTickerInSelection(stock.suffix)"
            >
              <StockLogo
                :symbol="stock.suffix"
                :url="stock.logoUrl"
                class="size-9! text-sm"
              />
              <div class="flex-1 min-w-0 text-left">
                <p class="text-sm font-semibold text-highlighted">
                  {{ stock.suffix }}
                </p>
                <p class="text-xs text-muted truncate">
                  {{ stock.label }}
                </p>
              </div>
              <UIcon
                :name="statusIconForTicker(stock.suffix)"
                class="size-5"
                :class="statusIconColorClassForTicker(stock.suffix)"
              />
            </button>
          </template>

          <template v-else>
            <div
              v-if="searchStatus === 'pending'"
              class="py-8 flex justify-center"
            >
              <UIcon
                name="i-lucide-loader-2"
                class="size-5 text-primary-500 animate-spin"
              />
            </div>
            <template v-else>
              <button
                v-for="searchResult in searchResults ?? []"
                :key="searchResult.id"
                class="w-full flex items-center gap-3 px-2 py-2 rounded-md hover:bg-accented cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                :disabled="isAlreadyAdded(searchResult.ticker)"
                @click="toggleTickerInSelection(searchResult.ticker)"
              >
                <StockLogo
                  :symbol="searchResult.ticker"
                  :url="searchResult.logoUrl"
                  class="size-9! text-sm"
                />
                <div class="flex-1 min-w-0 text-left">
                  <p class="text-sm font-semibold text-highlighted">
                    {{ searchResult.ticker }}
                  </p>
                  <p class="text-xs text-muted truncate">
                    {{ searchResult.name }}
                  </p>
                </div>
                <UIcon
                  :name="statusIconForTicker(searchResult.ticker)"
                  class="size-5"
                  :class="statusIconColorClassForTicker(searchResult.ticker)"
                />
              </button>
              <div
                v-if="searchStatus === 'success' && (!searchResults || searchResults.length === 0)"
                class="py-8 text-center text-sm text-muted"
              >
                {{ $t('addStock.noResults') }}
              </div>
            </template>
          </template>
        </div>

        <div class="flex items-center justify-between gap-3 pt-4 border-t border-muted">
          <p class="text-xs text-muted">
            <span v-if="selectedTickerCount > 0">
              {{ $t('addStock.selected', { n: selectedTickerCount }) }}
            </span>
          </p>
          <div class="flex gap-2">
            <UButton
              color="neutral"
              variant="ghost"
              class="cursor-pointer"
              :disabled="submitting"
              @click="openModel = false"
            >
              {{ $t('addStock.cancel') }}
            </UButton>
            <UButton
              color="primary"
              class="cursor-pointer"
              :loading="submitting"
              :disabled="selectedTickerCount === 0 || submitting"
              @click="submitSelection"
            >
              {{ $t('addStock.submit') }}
            </UButton>
          </div>
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { refDebounced } from '@vueuse/core'
import type { StockSearchResult } from '~/types/api-models'

// Shared "add tickers" dialog (debounced search + popular grid + multi-select).
// Used by both the watchlist and portfolio pages — emits the selected tickers
// and lets the caller perform the add + refetch.
const SEARCH_DEBOUNCE_MS = 300
const SEARCH_RESULT_LIMIT = 20

const props = defineProps<{
  open: boolean
  existingTickers: string[]
  submitting?: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'submit': [tickers: string[]]
}>()

const openModel = computed({
  get: () => props.open,
  set: nextOpenState => emit('update:open', nextOpenState),
})

const { $api } = useNuxtApp()
const popularStocks = usePopularStocks()

const searchTerm = ref('')
const searchTermDebounced = refDebounced(searchTerm, SEARCH_DEBOUNCE_MS)
const searchResults = ref<StockSearchResult[] | null>(null)
const searchStatus = ref<'idle' | 'pending' | 'success' | 'error'>('idle')

watch(searchTermDebounced, async rawQuery => {
  const trimmedQuery = rawQuery.trim()
  if (!trimmedQuery) {
    searchResults.value = null
    searchStatus.value = 'idle'
    return
  }
  searchStatus.value = 'pending'
  try {
    searchResults.value = await $api<StockSearchResult[]>('/stocks/search', {
      params: { query: trimmedQuery, limit: SEARCH_RESULT_LIMIT },
    })
    searchStatus.value = 'success'
  } catch {
    searchStatus.value = 'error'
    searchResults.value = []
  }
})

const selectedTickers = ref<Set<string>>(new Set())

function isAlreadyAdded(ticker: string) {
  return props.existingTickers.includes(ticker.toUpperCase())
}

function isInCurrentSelection(ticker: string) {
  return selectedTickers.value.has(ticker.toUpperCase())
}

function toggleTickerInSelection(ticker: string) {
  const normalizedTicker = ticker.toUpperCase()
  if (isAlreadyAdded(normalizedTicker)) return

  const updatedSelection = new Set(selectedTickers.value)
  if (updatedSelection.has(normalizedTicker)) updatedSelection.delete(normalizedTicker)
  else updatedSelection.add(normalizedTicker)
  selectedTickers.value = updatedSelection
}

function statusIconForTicker(ticker: string) {
  if (isAlreadyAdded(ticker)) return 'i-lucide-check'
  return isInCurrentSelection(ticker) ? 'i-lucide-check-circle-2' : 'i-lucide-plus-circle'
}

function statusIconColorClassForTicker(ticker: string) {
  if (isAlreadyAdded(ticker)) return 'text-dimmed'
  return isInCurrentSelection(ticker) ? 'text-primary-500' : 'text-dimmed'
}

const selectedTickerCount = computed(() => selectedTickers.value.size)

function submitSelection() {
  if (selectedTickerCount.value === 0) return
  emit('submit', Array.from(selectedTickers.value))
}

watch(
  () => props.open,
  isNowOpen => {
    if (isNowOpen) {
      selectedTickers.value = new Set()
      searchTerm.value = ''
      searchResults.value = null
      searchStatus.value = 'idle'
    }
  },
)
</script>
