<template>
  <div class="rounded-xl bg-elevated p-8 text-center">
    <div class="inline-flex items-center justify-center bg-default rounded-xl p-4 mb-3">
      <UIcon
        name="i-lucide-coffee"
        class="size-8 text-dimmed"
      />
    </div>
    <p class="text-sm font-medium text-highlighted">
      {{ t('watchlist.report.stub.title') }}
    </p>
    <p class="text-xs text-muted mt-1">
      {{ t('watchlist.report.stub.description') }}
    </p>
    <p
      v-if="summary"
      class="text-xs text-muted mt-4 max-w-md mx-auto"
    >
      {{ summary }}
    </p>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  summary: string | null
}>()

const { t } = useI18n()
</script>
