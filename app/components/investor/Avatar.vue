<template>
  <span
    class="inline-flex items-center justify-center shrink-0 overflow-hidden rounded-full bg-linear-to-br from-primary-500 to-primary-600 font-bold text-white shadow-sm select-none"
  >
    <img
      v-if="url && !imageError"
      :src="url"
      loading="lazy"
      class="h-full w-full object-cover"
      :alt="name"
      @error="imageError = true"
    >
    <span v-else>{{ initials }}</span>
  </span>
</template>

<script setup lang="ts">
// Investor avatar. The Investors API does not expose a photo URL yet, so this
// renders initials by default; `url` is wired for when the BE adds one.
const props = defineProps<{
  name: string
  url?: string | null
}>()

const imageError = ref(false)

const initials = computed(() => {
  const parts = props.name?.trim().split(/\s+/).filter(Boolean) ?? []
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0]!.charAt(0).toUpperCase()
  return (parts[0]!.charAt(0) + parts[parts.length - 1]!.charAt(0)).toUpperCase()
})
</script>
