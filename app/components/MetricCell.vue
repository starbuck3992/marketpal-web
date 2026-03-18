<template>
  <div>
    <p class="text-xs text-dimmed">
      {{ label }}
    </p>
    <p class="text-sm font-medium tabular-nums text-toned mt-0.5">
      {{ value }}
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{ label: string, value: string }>()
</script>
