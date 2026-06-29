<template>
  <div>
    <TabSkeleton v-if="isInitialLoading" />
    <ErrorState
      v-else-if="status === 'error'"
      :retry="refresh"
    />
    <template v-else-if="items.length">
      <DashboardInsiderList
        :items="items"
        :mark-unlocked="markUnlocked"
        :toggle-read="toggleRead"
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
      :title="$t('dashboard.insider.empty.title')"
      :description="$t('dashboard.insider.empty.description')"
      icon="i-lucide-user-round-search"
    />
  </div>
</template>

<script setup lang="ts">
import type { DashboardInsider } from '~/types/api-models'

const route = useRoute()
const { items, totalCount, page, limit, status, refresh, setPage }
  = useDashboardPaged<DashboardInsider>('/dashboard/insider')

// Deep-link from the overview strip — expand this row if it's on the page.
const expandId = computed(() =>
  typeof route.query.expandId === 'string' ? route.query.expandId : null,
)

const isInitialLoading = computed(
  () => (status.value === 'idle' || status.value === 'pending') && items.value.length === 0,
)

// The AI insider summary is shared per (stockId, transactionDate): unlocking one
// trade unlocks the summary for all of that stock's same-day trades, so flip
// every matching row (§10 #3).
function markUnlocked(row: DashboardInsider) {
  const sameDay = (a: string, b: string) => a.slice(0, 10) === b.slice(0, 10)
  for (const candidate of items.value) {
    if (candidate.stockId === row.stockId && sameDay(candidate.transactionDate, row.transactionDate)) {
      candidate.aiSummaryUnlocked = true
    }
  }
}

// Read state is per-row (unlike the shared same-day AI summary): the toggle flips
// just this row, optimistically, via useDashboardRead.
const { toggleRead } = useDashboardRead('insider')

function onPageChange(uiPage: number) {
  setPage(uiPage - 1)
}
</script>
