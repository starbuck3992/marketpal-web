<template>
  <USelectMenu
    :model-value="selectedKey"
    :items="options"
    value-key="value"
    :search-input="false"
    size="sm"
    :ui="{ base: 'min-w-36 cursor-pointer' }"
    icon="i-lucide-calendar"
    @update:model-value="onSelect"
  />
</template>

<script setup lang="ts">
import type { InvestorQuarter } from '~/types/api-models'

const props = defineProps<{
  quarters: InvestorQuarter[]
  year: number | null
  quarter: number | null
}>()

const emit = defineEmits<{
  select: [year: number, quarter: number]
}>()

const keyOf = (q: { year: number, quarter: number }) => `${q.year}-${q.quarter}`

const options = computed(() =>
  props.quarters.map(q => ({ label: q.label, value: keyOf(q) })),
)

const selectedKey = computed(() =>
  props.year != null && props.quarter != null
    ? keyOf({ year: props.year, quarter: props.quarter })
    : undefined,
)

function onSelect(value: string) {
  const [year, quarter] = value.split('-').map(Number)
  if (year != null && quarter != null) emit('select', year, quarter)
}
</script>
