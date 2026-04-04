<template>
  <div class="flex flex-col items-center justify-center min-h-[70vh] px-4">
    <div class="flex flex-col items-center mb-12">
      <NuxtImg
        src="/images/logo-black.png"
        alt="MarketPal"
        class="h-20 w-20 sm:h-24 sm:w-24 mb-4 block dark:hidden"
      />
      <NuxtImg
        src="/images/logo-white.png"
        alt="MarketPal"
        class="h-20 w-20 sm:h-24 sm:w-24 mb-4 hidden dark:block"
      />

      <h1 class="text-3xl sm:text-4xl font-bold text-highlighted tracking-tight">
        MarketPal
      </h1>
      <p class="text-muted mt-2 text-sm sm:text-base">
        {{ $t('home.subtitle') }}
      </p>
    </div>

    <div class="w-full max-w-lg">
      <p class="text-sm font-medium text-dimmed uppercase tracking-wider mb-4 text-center">
        {{ $t('home.popularStocks') }}
      </p>
      <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <NuxtLink
          v-for="stock in popularStocks"
          :key="stock.id"
          :to="stock.to"
          class="flex items-center gap-3 p-3 rounded-xl bg-elevated hover:bg-accented border border-transparent hover:border-muted transition-all cursor-pointer"
        >
          <StockLogo
            :symbol="stock.suffix"
            :url="stock.logoUrl"
            class="size-8! text-xs"
          />
          <div class="min-w-0">
            <p class="text-sm font-medium text-highlighted truncate">{{ stock.suffix }}</p>
            <p class="text-xs text-muted truncate">{{ stock.label }}</p>
          </div>
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const popularStocks = usePopularStocks()

useSeoMeta({
  title: 'Akcie',
  description: 'Prozkoumej akcie, finanční data a analýzy na jednom místě.',
  ogTitle: 'Akcie | MarketPal',
  ogDescription: 'Prozkoumej akcie, finanční data a analýzy na jednom místě.',
})
</script>
