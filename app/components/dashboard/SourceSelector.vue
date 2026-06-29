<template>
  <UPopover
    v-model:open="popoverOpen"
    mode="click"
    :content="{ align: 'start' }"
  >
    <button class="flex items-center gap-1.5 group cursor-pointer">
      <span class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight truncate max-w-56 sm:max-w-sm">
        {{ currentLabel }}
      </span>
      <UIcon
        name="i-lucide-chevron-down"
        class="size-5 text-muted group-hover:text-highlighted transition-colors shrink-0"
      />
    </button>
    <template #content>
      <div class="p-2 min-w-60 max-w-80">
        <button
          class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md hover:bg-accented text-left cursor-pointer"
          @click="choosePortfolio"
        >
          <span
            class="flex items-center gap-2 truncate text-sm"
            :class="source.sourceType.value === 'portfolio' ? 'text-highlighted font-medium' : 'text-muted'"
          >
            <UIcon
              name="i-lucide-briefcase"
              class="size-4 shrink-0"
            />
            {{ $t('dashboard.source.portfolio') }}
          </span>
          <UIcon
            v-if="source.sourceType.value === 'portfolio'"
            name="i-lucide-check"
            class="size-4 text-primary-500 shrink-0"
          />
        </button>

        <template v-if="source.watchlists.value.length > 0">
          <div class="my-1 border-t border-muted" />
          <p class="px-3 py-1 text-[11px] font-medium text-dimmed uppercase tracking-wider">
            {{ $t('dashboard.source.watchlists') }}
          </p>
          <ul class="max-h-72 overflow-y-auto">
            <li
              v-for="watchlist in source.watchlists.value"
              :key="watchlist.id"
            >
              <button
                class="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-md hover:bg-accented text-left cursor-pointer"
                @click="chooseWatchlist(watchlist.id)"
              >
                <span
                  class="flex items-center gap-2 truncate text-sm"
                  :class="isActiveWatchlist(watchlist.id) ? 'text-highlighted font-medium' : 'text-muted'"
                >
                  <UIcon
                    name="i-lucide-bookmark"
                    class="size-4 shrink-0"
                  />
                  {{ watchlist.name }}
                </span>
                <UIcon
                  v-if="isActiveWatchlist(watchlist.id)"
                  name="i-lucide-check"
                  class="size-4 text-primary-500 shrink-0"
                />
              </button>
            </li>
          </ul>
        </template>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
const { t } = useI18n()
const source = useDashboardSource()

const popoverOpen = ref(false)

const currentLabel = computed(() => {
  if (source.sourceType.value === 'watchlist' && source.selectedWatchlist.value) {
    return source.selectedWatchlist.value.name
  }
  return t('dashboard.source.portfolio')
})

function isActiveWatchlist(id: string) {
  return source.sourceType.value === 'watchlist' && source.watchlistId.value === id
}

function choosePortfolio() {
  source.selectPortfolio()
  popoverOpen.value = false
}

function chooseWatchlist(id: string) {
  source.selectWatchlist(id)
  popoverOpen.value = false
}
</script>
