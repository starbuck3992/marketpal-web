<template>
  <UApp :locale="cs">
    <NuxtLoadingIndicator color="var(--color-primary-500)" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <TokenLimitModal />
  </UApp>
</template>

<script setup lang="ts">
import { cs } from '@nuxt/ui/locale'

// Dev helper: test token limit modal via browser console → window.__triggerTokenLimit()
if (import.meta.dev && import.meta.client) {
  const tokenLimit = useTokenLimit();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (window as Record<string, any>).__triggerTokenLimit = () =>
    tokenLimit.trigger()
}
</script>
