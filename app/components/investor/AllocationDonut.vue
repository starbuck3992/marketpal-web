<template>
  <div class="flex flex-col items-center">
    <DeferredChart
      :option="option"
      height="180px"
      class="w-full"
    />

    <!-- List legend — long industry names never overlap the donut -->
    <ul class="w-full mt-3 space-y-1.5 max-h-44 overflow-y-auto scrollbar-hide">
      <li
        v-for="(slice, index) in slices"
        :key="slice.industryTitle"
        class="flex items-center gap-2 text-xs"
      >
        <span
          class="size-2.5 rounded-full shrink-0"
          :style="{ backgroundColor: color(index) }"
        />
        <span
          class="text-muted truncate flex-1 min-w-0"
          :title="slice.industryTitle"
        >
          {{ slice.industryTitle }}
        </span>
        <span class="text-highlighted font-medium tabular-nums shrink-0">
          {{ formatPercent(slice.weight, 1) }}
        </span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import type { FilerSector } from '~/types/api-models'

const props = defineProps<{
  sectors: FilerSector[]
}>()

const { segmentColors } = useChartTheme()
const { formatPercent } = useFormatters()

const color = (index: number) => segmentColors[index % segmentColors.length]

// Largest sectors first; tiny slivers collapse into an "Other" wedge so the
// donut stays legible.
const slices = computed(() => {
  const sorted = [...props.sectors]
    .filter(s => s.weight > 0)
    .sort((a, b) => b.weight - a.weight)
  const top = sorted.slice(0, 8)
  const rest = sorted.slice(8)
  const restWeight = rest.reduce((sum, s) => sum + s.weight, 0)
  return restWeight > 0
    ? [...top, { industryTitle: '—', weight: restWeight } as FilerSector]
    : top
})

const option = computed<ECOption>(() => ({
  tooltip: {
    trigger: 'item',
    confine: true,
    formatter: (params: unknown) => {
      const p = params as { name: string, value: number, percent: number }
      return `<div style="font-size:12px"><b>${p.name}</b><br/>${formatPercent(p.value, 1)}</div>`
    },
  },
  series: [
    {
      type: 'pie',
      radius: ['58%', '82%'],
      center: ['50%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 3, borderColor: 'transparent', borderWidth: 2 },
      label: { show: false },
      labelLine: { show: false },
      emphasis: { scaleSize: 5 },
      data: slices.value.map((s, i) => ({
        name: s.industryTitle,
        value: Number(s.weight.toFixed(2)),
        itemStyle: { color: color(i) },
      })),
    },
  ],
  animation: true,
  animationDuration: 400,
}))
</script>
