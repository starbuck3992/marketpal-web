<template>
  <div class="space-y-6 pt-4">
    <div class="bg-elevated rounded-xl p-4">
      <USkeleton class="h-3 w-32 mb-4" />
      <div class="flex items-end gap-2 h-48">
        <USkeleton v-for="i in 8" :key="i" class="flex-1 rounded-t" :style="{ height: barHeights[i - 1] + '%' }" />
      </div>
      <div class="flex justify-between mt-3">
        <USkeleton v-for="i in 8" :key="'l' + i" class="h-2 w-8" />
      </div>
    </div>

    <div class="space-y-0">
      <div v-for="i in 5" :key="i" class="flex items-center gap-4 py-3 border-b border-muted/30">
        <USkeleton class="h-3 w-28" />
        <div class="flex-1" />
        <USkeleton class="h-3 w-16" />
        <USkeleton class="h-3 w-16" />
        <USkeleton class="h-3 w-16" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const barHeights = Array.from({ length: 8 }, () => 30 + Math.random() * 60)
</script>
