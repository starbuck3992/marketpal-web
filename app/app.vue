<template>
  <UApp :locale="cs">
    <NuxtLoadingIndicator color="var(--color-primary-500)" />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <TokenLimitModal />
    <PremiumRequiredModal />
  </UApp>
</template>

<script setup lang="ts">
import { cs } from '@nuxt/ui/locale'
</script>
