<template>
  <UApp :locale="en">
    <NuxtLoadingIndicator color="var(--color-primary-500)" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <TokenLimitModal />
    <PremiumRequiredModal />
  </UApp>
</template>

<script setup lang="ts">
import { en } from '@nuxt/ui/locale'
</script>
