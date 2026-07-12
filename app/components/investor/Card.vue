<template>
  <NuxtLink
    :to="`/investors/${investor.slug}`"
    class="group relative flex h-full flex-col rounded-2xl bg-default border border-default overflow-hidden cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:border-primary-300 dark:hover:border-primary-700"
  >
    <div class="flex h-full flex-col gap-4 p-5">
      <!-- Top row: style badge (left), rank slot (right — none in data) -->
      <div class="flex min-h-5 items-start justify-between gap-2">
        <InvestorStyleBadge
          :style="investor.style"
          :style-label="investor.styleLabel"
        />
      </div>

      <!-- Avatar + name (centered) -->
      <div class="flex flex-col items-center text-center gap-3">
        <div class="relative">
          <div class="absolute inset-0 rounded-full bg-primary-500/25 blur-xl" />
          <InvestorAvatar
            :name="investor.displayName"
            :slug="investor.slug"
            :url="investor.photoUrl"
            class="relative size-20 sm:size-24 text-2xl ring-2 ring-primary-400/40"
          />
        </div>
        <div class="min-w-0">
          <p class="text-base font-bold text-highlighted leading-tight">
            {{ investor.displayName }}
          </p>
          <p class="text-xs text-muted leading-tight mt-0.5">
            {{ investor.filerName }}
          </p>
        </div>
      </div>

      <!-- AUM / positions -->
      <div class="grid grid-cols-2 gap-2 border-t border-default pt-3">
        <div class="min-w-0">
          <p class="text-[10px] font-medium text-dimmed uppercase tracking-wider">
            {{ $t('investors.card.aum') }}
          </p>
          <p class="text-lg font-bold text-highlighted tabular-nums leading-tight truncate">
            {{ formatCompact(portfolioValue, 'USD') }}
          </p>
        </div>
        <div class="min-w-0 text-right">
          <p class="text-[10px] font-medium text-dimmed uppercase tracking-wider">
            {{ $t('investors.card.positions') }}
          </p>
          <p class="text-lg font-bold text-highlighted tabular-nums leading-tight">
            {{ investor.positionsCount ?? '--' }}
          </p>
        </div>
      </div>

      <!-- Top positions as ticker chips -->
      <div
        v-if="topPositions.length"
        class="space-y-2 border-t border-default pt-3"
      >
        <p class="text-[10px] font-medium text-dimmed uppercase tracking-wider">
          {{ $t('investors.card.topPositions') }}
        </p>
        <div class="flex flex-wrap gap-x-3 gap-y-2.5">
          <div
            v-for="position in topPositions"
            :key="position.ticker ?? position.nameOfIssuer"
            class="flex items-center gap-1.5"
          >
            <StockLogo
              :symbol="position.ticker ?? position.nameOfIssuer"
              :url="position.logoUrl"
              class="size-6! rounded-full overflow-hidden bg-elevated"
            />
            <span class="text-xs font-semibold text-highlighted max-w-24 truncate">
              {{ position.ticker ?? position.nameOfIssuer }}
            </span>
          </div>
        </div>
      </div>

      <div class="flex-1" />

      <!-- Latest filing -->
      <div
        v-if="investor.lastQuarter"
        class="flex items-center gap-1.5 text-xs text-muted"
      >
        <UIcon
          name="i-lucide-clock"
          class="size-3.5 text-dimmed shrink-0"
        />
        {{ $t('investors.card.lastFiling') }}: {{ investor.lastQuarter }}
      </div>

      <!-- QoQ / 1Y -->
      <div class="grid grid-cols-2 gap-2">
        <div class="rounded-lg bg-elevated px-3 py-2 text-center">
          <p class="text-[10px] font-medium text-dimmed uppercase tracking-wider">
            {{ $t('investors.card.qoq') }}
          </p>
          <p
            class="text-base font-bold tabular-nums leading-tight"
            :class="perfColor(investor.changeQoQPct)"
          >
            {{ formatPct(investor.changeQoQPct ?? null) }}
          </p>
        </div>
        <div class="rounded-lg bg-elevated px-3 py-2 text-center">
          <p class="text-[10px] font-medium text-dimmed uppercase tracking-wider">
            {{ $t('investors.card.perf1yShort') }}
          </p>
          <p
            class="text-base font-bold tabular-nums leading-tight"
            :class="perfColor(investor.performance1Year)"
          >
            {{ formatPct(investor.performance1Year) }}
          </p>
        </div>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { InvestorListItem } from '~/types/api-models'

const props = defineProps<{
  investor: InvestorListItem
}>()

const { formatCompact, formatPct } = useFormatters()

// `topPositions`/`portfolioValueUsd`/`change*` are pending BE list enrichment —
// degrade gracefully until then.
const topPositions = computed(() => (props.investor.topPositions ?? []).slice(0, 10))
const portfolioValue = computed(
  () => props.investor.portfolioValueUsd ?? props.investor.assetsUnderManagement ?? null,
)

const perfColor = (value: number | null | undefined) => {
  if (value == null) return 'text-dimmed'
  return value >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
}
</script>
