<template>
  <div>
    <p class="text-xs text-dimmed flex items-center gap-1">
      <UIcon
        v-if="icon"
        :name="icon"
        class="size-3"
      />
      {{ label }}
    </p>
    <p class="text-sm font-medium text-toned mt-0.5 flex items-center gap-1.5">
      <slot>{{ value }}</slot>
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string, value?: string, icon?: string }>()
</script>
