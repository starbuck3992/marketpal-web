<template>
  <div class="min-h-dvh flex items-center justify-center px-4">
    <div class="flex flex-col items-center text-center max-w-md">
      <div class="relative mb-8">
        <div class="absolute -inset-6 rounded-full bg-primary-500/10 animate-pulse-slow" />
        <NuxtImg src="/images/logo-black.png" alt="MarketPal" class="relative size-20 sm:size-24 dark:hidden" />
        <NuxtImg src="/images/logo-white.png" alt="MarketPal" class="relative size-20 sm:size-24 hidden dark:block" />
      </div>

      <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight mb-2">
        MarketPal
      </h1>

      <div class="flex items-center gap-2 mb-4">
        <span class="relative flex size-2.5">
          <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-warning-400 opacity-75" />
          <span class="relative inline-flex size-2.5 rounded-full bg-warning-500" />
        </span>
        <p class="text-sm font-medium text-warning-600 dark:text-warning-400">
          {{ $t('maintenance.title') }}
        </p>
      </div>

      <p class="text-muted text-sm sm:text-base leading-relaxed mb-6">
        {{ $t('maintenance.description') }}
      </p>

      <div class="flex items-center gap-2 text-dimmed text-xs">
        <UIcon name="i-lucide-wrench" class="size-3.5" />
        <span>{{ $t('maintenance.note') }}</span>
      </div>

      <div class="mt-8">
        <UColorModeButton class="cursor-pointer" />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'landing',
})

useSeoMeta({
  title: 'MarketPal — Údržba',
  description: 'Probíhá údržba. Brzy budeme zpět.',
})
</script>
