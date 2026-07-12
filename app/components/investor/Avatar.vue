<template>
  <span
    class="inline-flex items-center justify-center shrink-0 overflow-hidden rounded-full bg-linear-to-br from-primary-500 to-primary-600 font-bold text-white shadow-sm select-none"
  >
    <img
      v-if="source"
      :src="source"
      loading="lazy"
      class="h-full w-full object-cover"
      :alt="name"
      @error="sourceIndex++"
    >
    <span v-else>{{ initials }}</span>
  </span>
</template>

<script setup lang="ts">
// Investor avatar. Prefers the bundled portrait (`/investors/{slug}.png`),
// falls back to the API photo URL, then to initials.
const props = defineProps<{
  name: string
  slug?: string | null
  url?: string | null
}>()

const candidates = computed(() => {
  const sources: string[] = []
  if (props.slug) sources.push(`/investors/${props.slug}.png`)
  if (props.url) sources.push(props.url)
  return sources
})

// Index into `candidates`; bumped past the end when every source fails to load.
const sourceIndex = ref(0)
watch(candidates, () => {
  sourceIndex.value = 0
})

const source = computed(() => candidates.value[sourceIndex.value] ?? null)

const initials = computed(() => {
  const parts = props.name?.trim().split(/\s+/).filter(Boolean) ?? []
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase()
  return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase()
})
</script>
