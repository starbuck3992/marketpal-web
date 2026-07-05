<template>
  <div class="p-4 sm:p-6">
    <!-- Header -->
    <div class="mb-4 sm:mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
        {{ $t('investors.title') }}
      </h1>
      <p class="text-sm text-muted mt-1">
        {{ $t('investors.subtitle') }}
      </p>
    </div>

    <!-- Performance section: aggregate vs-S&P line + track-record scatter -->
    <div class="rounded-xl bg-elevated mb-4 sm:mb-6 overflow-hidden">
      <button
        class="w-full flex items-center justify-between gap-2 px-4 py-3 cursor-pointer"
        @click="trackRecordOpen = !trackRecordOpen"
      >
        <span class="flex items-center gap-2 text-sm font-semibold text-highlighted">
          <UIcon
            name="i-lucide-trophy"
            class="size-4 text-muted"
          />
          {{ $t('investors.performanceSection') }}
        </span>
        <UIcon
          name="i-lucide-chevron-down"
          class="size-4 text-dimmed transition-transform duration-200"
          :class="{ 'rotate-180': trackRecordOpen }"
        />
      </button>
      <div
        v-if="trackRecordOpen"
        class="px-4 pb-4 space-y-5"
      >
        <!-- Headline: how many curated investors beat the S&P per horizon. -->
        <div
          v-if="beatStats.length"
          class="grid grid-cols-2 sm:grid-cols-4 gap-2"
        >
          <div
            v-for="stat in beatStats"
            :key="stat.period"
            class="rounded-lg bg-default px-3 py-2.5 text-center"
          >
            <p class="text-lg font-bold text-highlighted tabular-nums leading-tight">
              {{ stat.beating }}<span class="text-sm font-medium text-muted"> / {{ stat.total }}</span>
            </p>
            <p class="text-[10px] font-medium text-dimmed uppercase tracking-wider mt-0.5">
              {{ $t('investors.beatStats.label', { horizon: stat.label }) }}
            </p>
          </div>
        </div>

        <div>
          <p class="text-xs text-muted mb-3">
            {{ $t('investors.trackRecord.subtitle') }}
          </p>
          <InvestorTrackRecordChart />
        </div>

        <!-- 13F-sleeve / price-return caveat (applies to everything above) -->
        <p class="text-[11px] text-dimmed">
          {{ $t('investors.series.disclaimer') }}
        </p>
      </div>
    </div>

    <!-- Controls -->
    <div class="flex flex-col sm:flex-row sm:items-center gap-2 mb-4">
      <UInput
        v-model="searchInput"
        icon="i-lucide-search"
        :placeholder="$t('investors.searchPlaceholder')"
        class="w-full sm:max-w-xs"
        :ui="{ trailing: 'pe-1' }"
      >
        <template
          v-if="searchInput"
          #trailing
        >
          <UButton
            color="neutral"
            variant="link"
            size="sm"
            icon="i-lucide-x"
            class="cursor-pointer"
            :aria-label="$t('investors.clearSearch')"
            @click="searchInput = ''"
          />
        </template>
      </UInput>

      <div class="flex items-center gap-2 sm:ml-auto">
        <USelect
          :model-value="orderBy"
          :items="sortItems"
          value-key="value"
          icon="i-lucide-arrow-up-down"
          class="min-w-44 cursor-pointer"
          @update:model-value="setSort"
        />
        <ViewToggle
          v-model="viewMode"
          :items="viewToggleItems"
        />
      </div>
    </div>

    <!-- State ladder -->
    <template v-if="(status === 'pending' || status === 'idle') && items.length === 0">
      <InvestorGridSkeleton
        v-if="viewMode === 'grid'"
        :count="pageSize"
      />
      <InvestorListSkeleton
        v-else
        :rows="12"
      />
    </template>
    <ErrorState
      v-else-if="status === 'error'"
      :retry="fetchPage"
    />
    <EmptyState
      v-else-if="items.length === 0"
      :title="$t('investors.empty.title')"
      :description="$t('investors.empty.description')"
      icon="i-lucide-users"
    />

    <template v-else>
      <div
        v-if="viewMode === 'grid'"
        class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
      >
        <InvestorCard
          v-for="investor in items"
          :key="investor.slug"
          :investor="investor"
        />
      </div>

      <InvestorTableView
        v-else
        :investors="items"
        :order-by="orderBy"
        @sort="onColumnSort"
      />

      <div
        v-if="totalPages > 1"
        class="flex justify-center mt-6"
      >
        <UPagination
          :page="page"
          :total="totalItems"
          :items-per-page="pageSize"
          @update:page="setPage"
        />
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { refDebounced } from '@vueuse/core'
import { INVESTOR_SORTS, toggleOrderBy } from '~/composables/useInvestors'
import { useUiSessionStore } from '~/stores/uiSession'

definePageMeta({ layout: 'default' })

const { t } = useI18n()

// Performance section — open by default (it's the headline visual); still
// collapsible so users can dismiss it. Lazy-mounts while collapsed.
const trackRecordOpen = ref(true)

// "X of N beat the S&P" per horizon — the section's headline stat.
const { horizons } = useInvestorPerformanceStats()
const HORIZON_LABEL_KEYS: Record<string, string> = {
  '1Y': 'investors.performance.horizon.1y',
  '3Y': 'investors.performance.horizon.3y',
  '5Y': 'investors.performance.horizon.5y',
  'SinceInception': 'investors.performance.horizon.inception',
}
const beatStats = computed(() =>
  horizons.value.map(h => ({
    ...h,
    label: HORIZON_LABEL_KEYS[h.period] ? t(HORIZON_LABEL_KEYS[h.period]!) : h.period,
  })),
)
const uiSession = useUiSessionStore()

const {
  items,
  page,
  pageSize,
  totalItems,
  totalPages,
  orderBy,
  status,
  fetchPage,
  setSort,
  setSearch,
  setPage,
} = useInvestors()

// Debounced search → server-side Gridify filter.
const searchInput = ref('')
const debouncedSearch = refDebounced(searchInput, 300)
watch(debouncedSearch, value => setSearch(value))

const viewMode = computed({
  get: () => uiSession.investorsViewMode,
  set: mode => uiSession.setInvestorsViewMode(mode),
})

const sortItems = computed(() =>
  INVESTOR_SORTS.map(sort => ({ label: t(sort.labelKey), value: sort.value as string })),
)

// Table column headers emit a field; convert to a toggled orderBy string.
function onColumnSort(field: string) {
  setSort(toggleOrderBy(orderBy.value, field))
}

const viewToggleItems = computed(() => [
  { label: t('investors.view.grid'), value: 'grid', icon: 'i-lucide-layout-grid' },
  { label: t('investors.view.table'), value: 'table', icon: 'i-lucide-list' },
])

useSeoMeta({
  title: () => t('investors.title'),
  description: () => t('investors.subtitle'),
  ogTitle: () => `${t('investors.title')} | MarketPal`,
  ogDescription: () => t('investors.subtitle'),
})
</script>
