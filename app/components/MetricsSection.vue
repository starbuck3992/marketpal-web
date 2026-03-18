<template>
  <div>
    <h3 class="text-sm font-semibold text-highlighted flex items-center gap-1.5 mb-3">
      <UIcon
        v-if="icon"
        :name="icon"
        class="size-4 text-muted"
      />
      {{ title }}
    </h3>
    <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-6 gap-y-3">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{ title: string, icon?: string }>()
</script>
