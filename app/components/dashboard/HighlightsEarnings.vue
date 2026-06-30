<template>
  <section>
    <div class="flex items-center justify-between gap-2 mb-3">
      <h2 class="text-sm font-semibold text-highlighted">
        {{ $t('dashboard.earnings.highlights.title') }}
      </h2>
      <NuxtLink
        to="/dashboard/earnings"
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
        class="h-24 w-44 shrink-0 rounded-xl"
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
        class="relative min-w-[180px] shrink-0"
      >
        <NuxtLink
          :to="{ path: '/dashboard/earnings', query: { expandId: item.id } }"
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
              <p class="text-[11px] text-dimmed leading-tight">
                {{ formatDate(item.date) }}
              </p>
            </div>
          </div>
          <dl class="space-y-0.5">
            <div class="flex items-center justify-between gap-2 text-xs">
              <dt class="text-muted">
                {{ $t('dashboard.earnings.eps') }}
              </dt>
              <dd
                class="font-medium tabular-nums"
                :class="surpriseClass(item.epsSurprisePct)"
              >
                {{ item.epsSurprisePct == null ? '—' : formatPct(item.epsSurprisePct) }}
              </dd>
            </div>
            <div class="flex items-center justify-between gap-2 text-xs">
              <dt class="text-muted">
                {{ $t('dashboard.earnings.revenue') }}
              </dt>
              <dd
                class="font-medium tabular-nums"
                :class="surpriseClass(item.revenueSurprisePct)"
              >
                {{ item.revenueSurprisePct == null ? '—' : formatPct(item.revenueSurprisePct) }}
              </dd>
            </div>
          </dl>
        </NuxtLink>
        <DashboardReadToggle
          :read="item.isRead"
          class="absolute top-2 right-2 z-10"
          @toggle="() => toggleRead(item)"
        />
      </div>
    </div>

    <p
      v-else
      class="text-sm text-muted py-6 text-center rounded-xl bg-elevated"
    >
      {{ $t('dashboard.earnings.highlights.empty') }}
    </p>
  </section>
</template>

<script setup lang="ts">
import type { DashboardEarningsItem } from '~/types/api-models'

const { items, status, refresh } = useDashboardHighlights<DashboardEarningsItem>(
  '/dashboard/earnings/highlights',
)
const { formatDate, formatPct } = useFormatters()
const { ensureLogos, logoFor } = useStockLogos()
const { toggleRead, markReadOnOpen } = useDashboardRead('earnings')

// Resolve real logos by ticker (highlights DTOs carry no logoUrl), batched via
// /stocks?tickers= and shared with the watchlist/portfolio logo cache.
watch(
  items,
  current => {
    if (current?.length) ensureLogos(current.map(item => item.ticker))
  },
  { immediate: true },
)

function surpriseClass(surprisePct: number | null) {
  if (surprisePct == null) return 'text-dimmed'
  return surprisePct >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
}
</script>
