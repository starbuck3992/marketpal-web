<template>
  <div class="rounded-xl bg-elevated p-4 sm:p-5">
    <div class="flex items-center gap-2 mb-2">
      <UIcon
        name="i-lucide-newspaper"
        class="size-4 text-muted"
      />
      <h3 class="text-sm font-semibold text-highlighted">
        {{ t('watchlist.report.summary') }}
      </h3>
    </div>
    <p class="text-sm leading-relaxed text-default">
      {{ summary }}
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  summary: string
}>()

const { t } = useI18n()
</script>
