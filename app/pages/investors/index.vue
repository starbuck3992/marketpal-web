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
        <!-- Aggregate cumulative return vs S&P 500 (hidden until BE data lands) -->
        <div v-if="aggregatePoints.length > 1">
          <p class="text-xs text-muted mb-3">
            {{ $t('investors.aggregate.subtitle') }}
          </p>
          <InvestorPerformanceSeriesChart
            :points="aggregatePoints"
            :series-label="$t('investors.series.aggregate')"
          />
        </div>

        <div>
          <p class="text-xs text-muted mb-3">
            {{ $t('investors.trackRecord.subtitle') }}
          </p>
          <InvestorTrackRecordChart />
        </div>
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

// Aggregate "our investors vs S&P 500" series; the chart hides until BE data
// exists (filers resynced post-deploy).
const { points: aggregatePoints } = useInvestorPerformanceSeries()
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
