<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
    <!-- Allocation -->
    <div class="rounded-xl border border-default bg-elevated p-4">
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
      <p
        v-else
        class="text-xs text-dimmed py-10 text-center"
      >
        {{ $t('investors.detail.noAllocation') }}
      </p>
    </div>

    <!-- Performance vs S&P 500: per-quarter beat/miss bars (demo-badged until
         the BE quarterly endpoint ships). -->
    <div class="rounded-xl border border-default bg-elevated p-4">
      <div class="flex items-center justify-between gap-2 mb-2">
        <h2 class="text-sm font-semibold text-highlighted flex items-center gap-2">
          <UIcon
            name="i-lucide-trophy"
            class="size-4 text-muted"
          />
          {{ $t('investors.detail.performance') }}
        </h2>
        <!-- Demo badge only once resolved — while pending we don't yet know
             whether real data replaces the demo series. -->
        <span
          v-if="quarterlyDemo && !quarterlyPending"
          class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-warning-100 text-warning-700 dark:bg-warning-900 dark:text-warning-300 text-[10px] font-medium"
        >
          <UIcon
            name="i-lucide-flask-conical"
            class="size-3"
          />
          {{ $t('investors.trackRecord.demo') }}
        </span>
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
      <p
        v-else
        class="text-xs text-dimmed py-10 text-center"
      >
        {{ $t('investors.quarterly.empty') }}
      </p>

      <!-- Caveat: the tracked portfolio is the 13F sleeve, price-return only
           (excl. dividends) — not the whole firm/fund. -->
      <p class="text-[11px] text-dimmed mt-2">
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
  quarterlyDemo?: boolean
  seriesLabel?: string
}>()
</script>
