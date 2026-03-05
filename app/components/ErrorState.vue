<template>
  <div class="flex flex-col items-center justify-center py-16 sm:py-24 animate-fade-in">
    <div class="relative mb-6">
      <div class="absolute inset-0 bg-error-500/10 rounded-full blur-xl animate-pulse-slow" />
      <div class="relative bg-error-50 dark:bg-error-950/40 border border-error-200 dark:border-error-800/50 rounded-2xl p-5">
        <UIcon name="i-lucide-triangle-alert" class="size-10 text-error-400 dark:text-error-500" />
      </div>
    </div>

    <h2 class="text-xl font-semibold text-highlighted">
      {{ title || $t('error.title') }}
    </h2>
    <p class="text-sm text-muted mt-2 max-w-md text-center leading-relaxed">
      {{ description || $t('error.description') }}
    </p>

    <div class="flex items-center gap-3 mt-8">
      <UButton
        v-if="retry"
        :label="$t('error.retry')"
        icon="i-lucide-refresh-cw"
        color="primary"
        variant="subtle"
        size="md"
        class="cursor-pointer"
        @click="retry"
      />
      <UButton
        :label="$t('error.goHome')"
        icon="i-lucide-home"
        variant="ghost"
        color="neutral"
        size="md"
        class="cursor-pointer"
        to="/"
      />
    </div>

    <div class="mt-10 flex items-center gap-3">
      <span class="h-px w-8 bg-muted" />
      <div class="flex items-center gap-1.5 text-dimmed">
        <UIcon name="i-lucide-chart-no-axes-combined" class="size-3.5" />
        <span class="text-xs">MarketPal</span>
      </div>
      <span class="h-px w-8 bg-muted" />
    </div>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string
  description?: string
  retry?: () => void
}>()
</script>

<style scoped>
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
}
.animate-fade-in { animation: fadeIn 0.4s ease-out both; }

@keyframes pulseSlow {
  0%, 100% { opacity: 0.4; transform: scale(1); }
  50% { opacity: 0.7; transform: scale(1.1); }
}
.animate-pulse-slow { animation: pulseSlow 3s ease-in-out infinite; }
</style>
