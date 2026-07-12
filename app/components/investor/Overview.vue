<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <!-- Allocation -->
    <div class="rounded-xl border border-default bg-elevated p-4 flex flex-col">
      <h2 class="text-sm font-semibold text-highlighted flex items-center gap-2 mb-2">
        <UIcon
          name="i-lucide-pie-chart"
          class="size-4 text-muted"
        />
        {{ $t('investors.detail.allocation') }}
      </h2>
      <!-- Skeleton (idle ≡ pending) sized to the donut + legend to avoid a shift on arrival. -->
      <div
        v-if="sectorsPending"
        class="space-y-3"
      >
        <USkeleton class="h-44 w-full rounded-lg" />
        <div class="space-y-1.5">
          <USkeleton
            v-for="l in 4"
            :key="l"
            class="h-3 w-full"
          />
        </div>
      </div>
      <InvestorAllocationDonut
        v-else-if="sectors.length"
        :sectors="sectors"
      />
      <!-- Grow to fill the card height and center the message, matching the
           performance card's empty state alongside it. -->
      <p
        v-else
        class="text-xs text-dimmed text-center flex-1 flex items-center justify-center"
      >
        {{ $t('investors.detail.noAllocation') }}
      </p>
    </div>

    <!-- Performance vs S&P 500: per-quarter beat/miss bars. Real BE data only —
         empty state when the filer has no synced quarterly performance. -->
    <div class="rounded-xl border border-default bg-elevated p-4 flex flex-col">
      <div class="flex items-center justify-between gap-2 mb-2">
        <h2 class="text-sm font-semibold text-highlighted flex items-center gap-2">
          <UIcon
            name="i-lucide-trophy"
            class="size-4 text-muted"
          />
          {{ $t('investors.detail.performance') }}
        </h2>
      </div>

      <!-- Skeleton (idle ≡ pending) matches the chart's 300px height — no shift on arrival. -->
      <USkeleton
        v-if="quarterlyPending"
        class="h-[300px] w-full rounded-lg"
      />
      <InvestorQuarterlyPerformanceChart
        v-else-if="quarterlyPoints && quarterlyPoints.length"
        :points="quarterlyPoints"
        :series-label="seriesLabel"
      />
      <!-- Grow to fill the card height (it stretches to the allocation card) and
           center the message, so the disclaimer below can sit at the bottom. -->
      <p
        v-else
        class="text-xs text-dimmed text-center flex-1 flex items-center justify-center"
      >
        {{ $t('investors.quarterly.empty') }}
      </p>

      <!-- Caveat: the tracked portfolio is the 13F sleeve, price-return only
           (excl. dividends) — not the whole firm/fund. Pinned to the card bottom. -->
      <p class="text-[11px] text-dimmed mt-auto pt-2">
        {{ $t('investors.series.disclaimer') }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FilerSector, QuarterlyPerformancePoint } from '~/types/api-models'

defineProps<{
  sectors: FilerSector[]
  // First holdings snapshot still in flight (idle ≡ pending) → skeleton.
  sectorsPending?: boolean
  quarterlyPoints?: QuarterlyPerformancePoint[]
  // Quarterly performance fetch still in flight (idle ≡ pending) → skeleton.
  quarterlyPending?: boolean
  seriesLabel?: string
}>()
</script>
