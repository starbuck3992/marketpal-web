<template>
  <svg
    v-if="linePath"
    :viewBox="`0 0 ${viewBoxWidth} ${viewBoxHeight}`"
    preserveAspectRatio="none"
    class="w-full h-full overflow-visible"
  >
    <path
      :d="areaPath"
      :fill="color"
      fill-opacity="0.18"
    />
    <path
      :d="linePath"
      :stroke="color"
      fill="none"
      stroke-width="1.5"
      stroke-linejoin="round"
      stroke-linecap="round"
    />
  </svg>
  <div
    v-else
    class="w-full h-full"
  />
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    values: number[]
    positive?: boolean
  }>(),
  { positive: true },
)

const viewBoxWidth = 100
const viewBoxHeight = 30
const edgePadding = 1

const color = computed(() =>
  props.positive ? 'var(--ui-color-success-500)' : 'var(--ui-color-error-500)',
)

const points = computed<Array<[number, number]>>(() => {
  const priceValues = props.values
  if (priceValues.length < 2) return []

  const minValue = Math.min(...priceValues)
  const maxValue = Math.max(...priceValues)
  const valueRange = maxValue - minValue || 1
  const drawableWidth = viewBoxWidth - edgePadding * 2
  const drawableHeight = viewBoxHeight - edgePadding * 2

  return priceValues.map((value, index) => {
    const pointX = edgePadding + (index / (priceValues.length - 1)) * drawableWidth
    const pointY = edgePadding + drawableHeight - ((value - minValue) / valueRange) * drawableHeight
    return [pointX, pointY]
  })
})

const linePath = computed(() => {
  if (points.value.length === 0) return null
  return points.value
    .map(([pointX, pointY], index) => (index === 0 ? `M ${pointX} ${pointY}` : `L ${pointX} ${pointY}`))
    .join(' ')
})

const areaPath = computed(() => {
  if (points.value.length === 0) return ''
  const firstPoint = points.value[0]
  const lastPoint = points.value[points.value.length - 1]
  return `${linePath.value} L ${lastPoint[0]} ${viewBoxHeight} L ${firstPoint[0]} ${viewBoxHeight} Z`
})
</script>
