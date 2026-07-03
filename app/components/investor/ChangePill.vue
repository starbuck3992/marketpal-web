<template>
  <span
    class="tabular-nums whitespace-nowrap"
    :class="[colorClass, sizeClass]"
  >
    {{ formatPct(value) }}
  </span>
</template>

<script setup lang="ts">
// Signed, colour-coded percentage delta. Expects an already-percent number
// (e.g. 12.5 → "+12.50%"); renders a muted "--" for null.
const props = withDefaults(
  defineProps<{
    value: number | null
    size?: 'xs' | 'sm'
  }>(),
  { size: 'sm' },
)

const { formatPct } = useFormatters()

const colorClass = computed(() => {
  if (props.value == null) return 'text-dimmed'
  return props.value >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
})

const sizeClass = computed(() => (props.size === 'xs' ? 'text-xs' : 'text-sm font-medium'))
</script>
