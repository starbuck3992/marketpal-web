<template>
  <section class="rounded-xl bg-elevated p-4 sm:p-5">
    <div class="flex items-center gap-2 mb-3">
      <UIcon
        name="i-lucide-moon"
        class="size-4 text-muted"
      />
      <h3 class="text-sm font-semibold text-highlighted">
        {{ t('watchlist.report.quietStocks') }}
      </h3>
    </div>
    <div class="flex flex-wrap gap-2">
      <NuxtLink
        v-for="entry in stocks"
        :key="entry.ticker"
        :to="`/stocks/${entry.ticker}`"
        class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-default text-xs font-semibold text-highlighted hover:bg-accented transition-colors cursor-pointer"
      >
        <StockLogo
          :symbol="entry.ticker"
          :url="entry.metadata?.logoUrl ?? null"
          class="size-4! text-[10px]"
        />
        {{ entry.ticker }}
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import type { QuietStockView } from '~/composables/useWatchlistReport'

defineProps<{
  stocks: QuietStockView[]
}>()

const { t } = useI18n()
</script>
