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
      <InvestorAllocationDonut
        v-if="sectors.length"
        :sectors="sectors"
      />
      <p
        v-else
        class="text-xs text-dimmed py-10 text-center"
      >
        {{ $t('investors.detail.noAllocation') }}
      </p>
    </div>

    <!-- Performance vs S&P 500: cumulative line series when available,
         scalar 1Y/3Y/5Y bars as the fallback (series is empty until resync). -->
    <div class="rounded-xl border border-default bg-elevated p-4">
      <h2 class="text-sm font-semibold text-highlighted flex items-center gap-2 mb-2">
        <UIcon
          name="i-lucide-trophy"
          class="size-4 text-muted"
        />
        {{ $t('investors.detail.performance') }}
      </h2>
      <InvestorPerformanceSeriesChart
        v-if="seriesPoints && seriesPoints.length > 1"
        :points="seriesPoints"
        :series-label="seriesLabel"
      />
      <InvestorPerformanceChart
        v-else
        :performance="performance"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FilerSector, InvestorPerformance, PerformanceSeriesPoint } from '~/types/api-models'

defineProps<{
  sectors: FilerSector[]
  performance?: InvestorPerformance | null
  seriesPoints?: PerformanceSeriesPoint[]
  seriesLabel?: string
}>()
</script>
