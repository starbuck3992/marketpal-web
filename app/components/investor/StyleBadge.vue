<template>
  <span
    v-if="label"
    class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-elevated text-[11px] font-medium text-muted whitespace-nowrap"
  >
    <UIcon
      name="i-lucide-compass"
      class="size-3"
    />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
// Investing-style pill (e.g. "Value", "Growth"). Falls back to the raw style
// key when no human label is provided; renders nothing when both are empty.
const props = defineProps<{
  style?: string | null
  styleLabel?: string | null
}>()

const label = computed(() => props.styleLabel || props.style || '')
</script>
