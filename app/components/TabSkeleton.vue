<template>
  <div class="space-y-4 pt-4">
    <div class="flex items-center justify-end">
      <USkeleton class="h-7 w-20 rounded-md" />
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div
        v-for="c in 2"
        :key="c"
        class="bg-elevated rounded-xl p-4"
      >
        <USkeleton class="h-3 w-32 mb-4" />
        <div class="flex items-end gap-2 h-48">
          <USkeleton
            v-for="i in 6"
            :key="i"
            class="flex-1 rounded-t"
            :style="{ height: barHeights[c - 1]![i - 1] + '%' }"
          />
        </div>
        <div class="flex justify-between mt-3">
          <USkeleton
            v-for="i in 6"
            :key="'l' + i"
            class="h-2 w-8"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const barHeights = [
  [65, 80, 45, 70, 55, 85],
  [50, 75, 60, 40, 80, 55],
]
</script>
