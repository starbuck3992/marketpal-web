<template>
  <!-- Both sections own their skeleton / error / empty states. -->
  <div class="pt-4 grid grid-cols-1 lg:grid-cols-2 gap-6">
    <StockLatestNews
      :symbol="symbol"
      :limit="10"
    />
    <StockPressReleases
      :symbol="symbol"
      :limit="10"
    />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  symbol: string
}>()
</script>
