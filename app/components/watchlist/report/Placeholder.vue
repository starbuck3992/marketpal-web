<template>
  <EmptyState
    :title="t('watchlist.report.placeholder.title')"
    :description="t('watchlist.report.placeholder.description')"
    icon="i-lucide-sparkles"
  >
    <ul class="text-sm text-muted text-left space-y-2 mb-6 max-w-sm mx-auto">
      <li class="flex items-start gap-2">
        <UIcon
          name="i-lucide-check"
          class="size-4 mt-0.5 text-primary-500 shrink-0"
        />
        <span>{{ t('watchlist.report.placeholder.bullets.summary') }}</span>
      </li>
      <li class="flex items-start gap-2">
        <UIcon
          name="i-lucide-check"
          class="size-4 mt-0.5 text-primary-500 shrink-0"
        />
        <span>{{ t('watchlist.report.placeholder.bullets.moves') }}</span>
      </li>
      <li class="flex items-start gap-2">
        <UIcon
          name="i-lucide-check"
          class="size-4 mt-0.5 text-primary-500 shrink-0"
        />
        <span>{{ t('watchlist.report.placeholder.bullets.watch') }}</span>
      </li>
    </ul>

    <UButton
      color="primary"
      icon="i-lucide-sparkles"
      class="cursor-pointer"
      :loading="generating"
      :disabled="generating"
      @click="emit('generate')"
    >
      {{ t('watchlist.report.placeholder.cta') }}
    </UButton>
  </EmptyState>
</template>

<script setup lang="ts">
defineProps<{
  generating: boolean
}>()

const emit = defineEmits<{
  generate: []
}>()

const { t } = useI18n()
</script>
