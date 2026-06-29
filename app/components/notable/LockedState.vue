<template>
  <div class="flex flex-col items-center justify-center py-20 sm:py-28 text-center animate-fade-in">
    <div class="relative mb-6">
      <div class="absolute inset-0 bg-warning-500/10 rounded-full blur-xl animate-pulse-slow" />
      <div class="relative rounded-full bg-warning-100 dark:bg-warning-900/30 p-4">
        <UIcon
          name="i-lucide-lock"
          class="size-9 text-warning-500"
        />
      </div>
    </div>

    <h2 class="text-xl font-semibold text-highlighted">
      {{ $t('notableInvestors.locked.title') }}
    </h2>
    <p class="text-sm text-muted mt-2 max-w-md leading-relaxed">
      {{ $t('notableInvestors.locked.description') }}
    </p>

    <div class="flex items-center gap-3 mt-8">
      <UButton
        color="primary"
        icon="i-lucide-crown"
        size="md"
        class="cursor-pointer"
        to="/pricing"
      >
        {{ $t('notableInvestors.locked.cta') }}
      </UButton>
      <UButton
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        size="md"
        class="cursor-pointer"
        to="/notable-investors"
      >
        {{ $t('notableInvestors.locked.back') }}
      </UButton>
    </div>
  </div>
</template>
