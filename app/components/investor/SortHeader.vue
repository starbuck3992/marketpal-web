<template>
  <button
    class="inline-flex items-center gap-1 cursor-pointer text-muted font-medium hover:text-highlighted transition-colors w-full"
    :class="align === 'right' ? 'justify-end' : 'justify-start'"
    @click="$emit('sort', field)"
  >
    {{ label }}
    <UIcon
      v-if="direction === 'asc'"
      name="i-lucide-arrow-up"
      class="size-3.5"
    />
    <UIcon
      v-else-if="direction === 'desc'"
      name="i-lucide-arrow-down"
      class="size-3.5"
    />
    <UIcon
      v-else
      name="i-lucide-arrow-up-down"
      class="size-3.5 text-dimmed"
    />
  </button>
</template>

<script setup lang="ts">
// Server-side sort header for Gridify-backed tables. Reflects the active
// `orderBy` ("<field> <dir>") and emits the field on click so the page can
// toggle direction and refetch.
const props = withDefaults(
  defineProps<{
    field: string
    orderBy: string
    label: string
    align?: 'left' | 'right'
  }>(),
  { align: 'left' },
)

defineEmits<{
  sort: [field: string]
}>()

const direction = computed<'asc' | 'desc' | null>(() => {
  const [field, dir] = props.orderBy.split(/\s+/)
  if (field !== props.field) return null
  return dir === 'asc' ? 'asc' : 'desc'
})
</script>
