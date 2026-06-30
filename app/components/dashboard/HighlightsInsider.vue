<template>
  <section>
    <div class="flex items-center justify-between gap-2 mb-3">
      <h2 class="text-sm font-semibold text-highlighted">
        {{ $t('dashboard.insider.highlights.title') }}
      </h2>
      <NuxtLink
        to="/dashboard/insider"
        class="text-xs text-primary-500 hover:text-primary-600 dark:text-primary-400 cursor-pointer inline-flex items-center gap-1"
      >
        {{ $t('dashboard.viewAll') }}
        <UIcon
          name="i-lucide-arrow-right"
          class="size-3.5"
        />
      </NuxtLink>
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
          :to="{ path: '/dashboard/insider', query: { expandId: item.id } }"
          class="block rounded-xl bg-elevated p-3 cursor-pointer hover:bg-accented transition-colors"
          @click="markReadOnOpen(item)"
        >
          <div class="flex items-center gap-2 mb-2">
            <StockLogo
              :symbol="item.ticker"
              :url="logoFor(item.ticker)"
              class="size-7! text-xs shrink-0"
            />
            <div class="min-w-0">
              <p class="text-sm font-semibold text-highlighted leading-tight">
                {{ item.ticker }}
              </p>
              <p class="text-[11px] text-dimmed leading-tight truncate max-w-32">
                {{ item.reportingName }}
              </p>
              <p class="text-[11px] text-dimmed leading-tight">
                {{ formatDate(item.transactionDate) }}
              </p>
            </div>
          </div>
          <div class="flex items-center justify-between gap-2">
            <span
              class="inline-flex items-center gap-1 text-[11px] font-medium"
              :style="{ color: categoryColor(item.transactionCategory) }"
            >
              <span
                class="inline-block size-2 rounded-full"
                :style="{ backgroundColor: categoryColor(item.transactionCategory) }"
              />
              {{ $t(`stockDetail.insiders.cat.${item.transactionCategory}`) }}
            </span>
            <span class="text-sm font-semibold text-highlighted tabular-nums">
              {{ formatCompact(item.transactionValue, 'USD') }}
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

    <!-- An empty conviction strip is the honest signal (§10 #4), not an error. -->
    <p
      v-else
      class="text-sm text-muted py-6 text-center rounded-xl bg-elevated"
    >
      {{ $t('dashboard.insider.highlights.empty') }}
    </p>
  </section>
</template>

<script setup lang="ts">
import type { DashboardInsiderItem } from '~/types/api-models'
import { CATEGORY_COLORS, type InsiderCategory } from '~/composables/useInsiderData'

const { items, status, refresh } = useDashboardHighlights<DashboardInsiderItem>(
  '/dashboard/insider/highlights',
)
const { formatCompact, formatDate } = useFormatters()
const { ensureLogos, logoFor } = useStockLogos()
const { toggleRead, markReadOnOpen } = useDashboardRead('insider')

// Resolve real logos by ticker (highlights DTOs carry no logoUrl), batched via
// /stocks?tickers= and shared with the watchlist/portfolio logo cache.
watch(
  items,
  current => {
    if (current?.length) ensureLogos(current.map(item => item.ticker))
  },
  { immediate: true },
)

function categoryColor(category: string) {
  return CATEGORY_COLORS[category as InsiderCategory] ?? CATEGORY_COLORS.Other
}
</script>
