<template>
  <div class="flex flex-col items-center justify-center py-16 text-center">
    <div class="bg-elevated rounded-xl p-4 mb-4">
      <UIcon
        :name="icon"
        class="size-8 text-dimmed"
      />
    </div>
    <p class="text-sm font-medium text-muted">
      {{ title || $t('empty.title') }}
    </p>
    <p class="text-xs text-dimmed mt-1 max-w-xs">
      {{ description || $t('empty.description') }}
    </p>
    <div
      v-if="$slots.default"
      class="mt-6"
    >
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    title?: string
    description?: string
    icon?: string
  }>(),
  {
    icon: 'i-lucide-chart-no-axes-combined',
  },
)
</script>
