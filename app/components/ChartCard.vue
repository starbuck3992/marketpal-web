<template>
  <div class="bg-elevated rounded-xl p-4">
    <div class="flex items-center justify-between mb-2">
      <h3 class="text-sm font-medium text-muted">
        {{ title }}
      </h3>
      <div
        v-if="ranges?.length"
        class="flex items-center gap-1"
      >
        <button
          v-for="r in ranges"
          :key="r"
          class="px-2 py-0.5 text-xs rounded-md transition-colors cursor-pointer"
          :class="
            modelValue === r
              ? 'bg-primary-500 text-white'
              : 'text-dimmed hover:text-muted hover:bg-accented'
          "
          @click="$emit('update:modelValue', r)"
        >
          {{ r }}
        </button>
      </div>
    </div>
    <slot />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title: string
  ranges?: readonly string[]
  modelValue?: string
}>()

defineEmits<{ 'update:modelValue': [value: string] }>()
</script>
