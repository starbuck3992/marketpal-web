<template>
  <button
    v-if="column.getCanSort()"
    class="inline-flex items-center gap-1 cursor-pointer text-muted font-medium hover:text-highlighted transition-colors w-full"
    :class="align === 'right' ? 'justify-end' : 'justify-start'"
    @click="column.toggleSorting()"
  >
    {{ label }}
    <UIcon
      v-if="column.getIsSorted() === 'asc'"
      name="i-lucide-arrow-up"
      class="size-3.5"
    />
    <UIcon
      v-else-if="column.getIsSorted() === 'desc'"
      name="i-lucide-arrow-down"
      class="size-3.5"
    />
    <UIcon
      v-else
      name="i-lucide-arrow-up-down"
      class="size-3.5 text-dimmed"
    />
  </button>
  <span
    v-else
    class="text-muted font-medium"
  >
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import type { Column } from '@tanstack/vue-table'

withDefaults(
  defineProps<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    column: Column<any, unknown>
    label: string
    align?: 'left' | 'right'
  }>(),
  { align: 'left' },
)
</script>
