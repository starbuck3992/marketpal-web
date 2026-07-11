<template>
  <div class="bg-elevated rounded-xl p-5 sm:p-6">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-sm font-medium text-muted">
        {{ $t('notableInvestors.sectors.title') }}
      </h3>
      <ViewToggle
        v-model="view"
        :items="viewItems"
      />
    </div>

    <!-- Horizontal bars (default), scaled to the largest weight so the chart
         reads full-width like the rest of MarketPal's bar visuals. -->
    <div
      v-if="view === 'bars'"
      class="space-y-2.5"
    >
      <div
        v-for="(sector, index) in displayedSectors"
        :key="sector.label"
        class="flex items-center gap-3"
      >
        <span class="text-xs text-toned w-32 sm:w-40 shrink-0 truncate">
          {{ sector.label }}
        </span>
        <div class="flex-1 h-4 bg-muted rounded-full overflow-hidden">
          <div
            class="h-full rounded-full transition-all duration-300"
            :style="{
              width: `${barWidth(sector.weight)}%`,
              backgroundColor: colorAt(index),
            }"
          />
        </div>
        <span class="text-xs font-medium text-highlighted tabular-nums w-12 text-right shrink-0">
          {{ formatPercent(sector.weight) }}
        </span>
      </div>
    </div>

    <!-- Donut alternative -->
    <ClientOnly v-else>
      <DeferredChart
        :option="pieOption"
        height="320px"
      />
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import type { Sector } from '~/types/api-models'

const props = defineProps<{
  sectors: Sector[]
}>()

const { t } = useI18n()
const { formatPercent } = useFormatters()
const { segmentColors } = useChartTheme()

const viewItems = [
  { label: t('notableInvestors.sectors.bars'), value: 'bars', icon: 'i-lucide-bar-chart-3' },
  { label: t('notableInvestors.sectors.pie'), value: 'pie', icon: 'i-lucide-pie-chart' },
]
const view = ref<'bars' | 'pie'>('bars')

// FMP returns ~40 fine-grained industries. Show the largest dozen and roll the
// rest into a single "Other" bucket so the chart stays readable.
const MAX_SECTORS = 12

const displayedSectors = computed(() => {
  const sorted = [...props.sectors]
    .map(sector => ({
      label: sector.industryTitleCs ?? sector.industryTitle,
      weight: sector.weight,
    }))
    .sort((a, b) => b.weight - a.weight)

  if (sorted.length <= MAX_SECTORS) return sorted

  const head = sorted.slice(0, MAX_SECTORS)
  const restWeight = sorted
    .slice(MAX_SECTORS)
    .reduce((sum, sector) => sum + sector.weight, 0)
  return [...head, { label: t('notableInvestors.sectors.other'), weight: restWeight }]
})

const maxWeight = computed(() =>
  displayedSectors.value.reduce((max, sector) => Math.max(max, sector.weight), 0),
)

function barWidth(weight: number) {
  if (maxWeight.value <= 0) return 0
  return Math.round((weight / maxWeight.value) * 100)
}

function colorAt(index: number) {
  // segmentColors is a fixed 8-entry palette; the modulo is always in range.
  return segmentColors[index % segmentColors.length]!
}

const pieOption = computed<ECOption>(() => ({
  tooltip: { trigger: 'item', formatter: '{b}: {c}%' },
  series: [
    {
      type: 'pie',
      radius: ['45%', '72%'],
      avoidLabelOverlap: true,
      itemStyle: { borderColor: 'var(--ui-bg)', borderWidth: 2 },
      label: { show: false },
      data: displayedSectors.value.map((sector, index) => ({
        name: sector.label,
        value: Math.round(sector.weight * 10) / 10,
        itemStyle: { color: colorAt(index) },
      })),
    },
  ],
}))
</script>
