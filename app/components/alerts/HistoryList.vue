<template>
  <div>
    <div
      v-if="isInitialLoading"
      class="space-y-3"
    >
      <USkeleton
        v-for="row in 3"
        :key="row"
        class="h-20 w-full rounded-xl"
      />
    </div>

    <!-- Full-screen error only when there is nothing on screen yet — a failed
      silent focus-refetch keeps the already-loaded rows visible instead. -->
    <ErrorState
      v-else-if="status === 'error' && fires.length === 0"
      :retry="load"
    />

    <template v-else-if="fires.length > 0">
      <div class="space-y-3">
        <AlertsFireCard
          v-for="fire in fires"
          :key="fire.id"
          :fire="fire"
          :logo-url="quotes[fire.ticker]?.summary?.logoUrl ?? null"
        />
      </div>
      <div
        v-if="totalCount > limit"
        class="flex justify-center mt-6"
      >
        <UPagination
          :page="page"
          :total="totalCount"
          :items-per-page="limit"
          @update:page="setPage"
        />
      </div>
    </template>

    <EmptyState
      v-else
      :title="t('alerts.history.empty.title')"
      :description="t('alerts.history.empty.description')"
      icon="i-lucide-bell-ring"
    />
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { fires, totalCount, page, limit, status, load, setPage } = useAlertFires()

// Fires carry no logo; hydrate from the batched stock summaries keyed by the
// distinct tickers on the current page (same reuse as the alerts list).
const fireTickers = computed(() => [...new Set(fires.value.map(fire => fire.ticker))])
const { quotes } = useStockQuotes(fireTickers)

// Skeleton only while the first page loads — focus refreshes and page
// switches keep the current rows visible.
const isInitialLoading = computed(
  () => (status.value === 'idle' || status.value === 'pending') && fires.value.length === 0,
)

onMounted(load)
</script>
