<template>
  <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
    <div
      v-for="n in count"
      :key="n"
      class="flex flex-col gap-4 rounded-2xl bg-default border border-default p-5"
    >
      <!-- style badge -->
      <USkeleton class="h-5 w-20 rounded-full" />

      <!-- avatar + name -->
      <div class="flex flex-col items-center gap-3">
        <USkeleton class="size-20 sm:size-24 rounded-full" />
        <USkeleton class="h-4 w-32" />
        <USkeleton class="h-3 w-24" />
      </div>

      <!-- AUM / positions -->
      <div class="grid grid-cols-2 gap-2 border-t border-default pt-3">
        <div class="space-y-1.5">
          <USkeleton class="h-2.5 w-10" />
          <USkeleton class="h-5 w-16" />
        </div>
        <div class="space-y-1.5 flex flex-col items-end">
          <USkeleton class="h-2.5 w-10" />
          <USkeleton class="h-5 w-10" />
        </div>
      </div>

      <!-- top positions: logo + ticker chips under a section label -->
      <div class="space-y-2 border-t border-default pt-3">
        <USkeleton class="h-2.5 w-20" />
        <div class="flex flex-wrap gap-x-3 gap-y-2.5">
          <div
            v-for="c in 5"
            :key="c"
            class="flex items-center gap-1.5"
          >
            <USkeleton class="size-6 rounded-full shrink-0" />
            <USkeleton class="h-3 w-10" />
          </div>
        </div>
      </div>

      <div class="flex-1" />

      <!-- latest filing line -->
      <USkeleton class="h-3.5 w-36" />

      <!-- QoQ / 1Y footer boxes -->
      <div class="grid grid-cols-2 gap-2">
        <USkeleton class="h-14 rounded-lg" />
        <USkeleton class="h-14 rounded-lg" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{ count?: number }>(), { count: 8 })
</script>
