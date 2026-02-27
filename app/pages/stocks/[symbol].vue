<template>
  <div>
    <h1 class="text-2xl font-bold text-zinc-700 dark:text-zinc-200">
      {{ symbol }}
    </h1>
    <p class="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
      {{ t('stockDetail.overview') }}
    </p>
  </div>
</template>

<script setup lang="ts">
const { t } = useI18n()
const route = useRoute()

const symbol = computed(() => (route.params.symbol as string).toUpperCase())
</script>
