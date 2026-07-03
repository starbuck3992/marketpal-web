<template>
  <section>
    <!-- No "view all" link — there is no filings list page. -->
    <div class="flex items-center justify-between gap-2 mb-3">
      <h2 class="text-sm font-semibold text-highlighted">
        {{ $t('dashboard.filings.highlights.title') }}
      </h2>
    </div>

    <div
      v-if="status === 'pending'"
      class="flex gap-3 overflow-hidden"
    >
      <USkeleton
        v-for="index in 4"
        :key="index"
        class="h-24 w-52 shrink-0 rounded-xl"
      />
    </div>

    <ErrorState
      v-else-if="status === 'error'"
      :retry="refresh"
    />

    <div
      v-else-if="items.length"
      class="flex gap-3 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1"
    >
      <div
        v-for="item in items"
        :key="item.id"
        class="relative min-w-[200px] shrink-0"
      >
        <NuxtLink
          :to="`/investors/${item.slug}`"
          class="block rounded-xl bg-elevated p-3 cursor-pointer hover:bg-accented transition-colors"
          @click="markReadOnOpen(item)"
        >
          <div class="min-w-0 pr-6 mb-2">
            <p class="text-sm font-semibold text-highlighted leading-tight truncate">
              {{ item.displayName }}
            </p>
            <p class="text-[11px] text-dimmed leading-tight truncate">
              {{ item.filerName }}
            </p>
          </div>
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-1.5 min-w-0">
              <UBadge
                color="neutral"
                variant="subtle"
                size="sm"
              >
                {{ item.label }}
              </UBadge>
              <UBadge
                v-if="item.isAmendment"
                color="warning"
                variant="subtle"
                size="sm"
              >
                {{ $t('dashboard.filings.amendment') }}
              </UBadge>
            </div>
            <span class="text-[11px] text-dimmed leading-tight shrink-0">
              {{ formatDate(item.filingDate) }}
            </span>
          </div>
        </NuxtLink>
        <DashboardReadToggle
          :read="item.isRead"
          class="absolute top-2 right-2 z-10"
          @toggle="() => toggleRead(item)"
        />
      </div>
    </div>

    <!-- [] outside 13F season is normal — quiet empty state, never an error. -->
    <p
      v-else
      class="text-sm text-muted py-6 text-center rounded-xl bg-elevated"
    >
      {{ $t('dashboard.filings.highlights.empty') }}
    </p>
  </section>
</template>

<script setup lang="ts">
// Global strip (not portfolio/watchlist-scoped) — deliberately ignores the
// dashboard source selector, hence useDashboardFilings over useDashboardHighlights.
const { items, status, refresh } = useDashboardFilings()
const { formatDate } = useFormatters()
const { toggleRead, markReadOnOpen } = useDashboardRead('filings')
</script>
