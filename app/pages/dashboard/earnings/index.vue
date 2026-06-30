<template>
  <div>
    <TabSkeleton v-if="isInitialLoading" />
    <ErrorState
      v-else-if="status === 'error'"
      :retry="refresh"
    />
    <template v-else-if="items.length">
      <DashboardEarningsList
        :items="items"
        :mark-unlocked="markUnlocked"
        :toggle-read="toggleRead"
        :mark-read-on-open="markReadOnOpen"
        :expand-id="expandId"
      />
      <div
        v-if="totalCount > limit"
        class="flex justify-center mt-6"
      >
        <UPagination
          :page="page + 1"
          :total="totalCount"
          :items-per-page="limit"
          @update:page="onPageChange"
        />
      </div>
    </template>
    <EmptyState
      v-else
      :title="$t('dashboard.earnings.empty.title')"
      :description="$t('dashboard.earnings.empty.description')"
      icon="i-lucide-calendar-clock"
    />
  </div>
</template>

<script setup lang="ts">
import type { DashboardEarnings } from '~/types/api-models'

const route = useRoute()
const { items, totalCount, page, limit, status, refresh, setPage }
  = useDashboardPaged<DashboardEarnings>('/dashboard/earnings')

// Deep-link from the overview strip — expand this row if it's on the page.
const expandId = computed(() =>
  typeof route.query.expandId === 'string' ? route.query.expandId : null,
)

// Skeleton while idle or pending and nothing to show yet (covers the initial
// client load without flashing the empty state).
const isInitialLoading = computed(
  () => (status.value === 'idle' || status.value === 'pending') && items.value.length === 0,
)

// Optimistic flip after a successful unlock/generate (we own the items ref).
function markUnlocked(row: DashboardEarnings) {
  row.aiSummaryUnlocked = true
}

// Per-row read toggle + mark-read-on-open (shared via useDashboardRead).
const { toggleRead, markReadOnOpen } = useDashboardRead('earnings')

// UPagination is 1-based; the API is 0-based.
function onPageChange(uiPage: number) {
  setPage(uiPage - 1)
}
</script>
