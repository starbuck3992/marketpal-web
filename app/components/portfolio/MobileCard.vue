<template>
  <div class="rounded-xl bg-elevated p-4">
    <!-- Header: identity on the left, Price / Change 1D on the right, actions -->
    <div class="flex items-start gap-3">
      <NuxtLink
        :to="`/stocks/${ticker}`"
        class="flex items-center gap-3 min-w-0 flex-1 cursor-pointer"
      >
        <StockLogo
          :symbol="ticker"
          :url="quote?.summary?.logoUrl ?? null"
          class="size-10! text-sm shrink-0"
        />
        <div class="min-w-0">
          <p class="text-sm font-semibold text-highlighted leading-tight">
            {{ ticker }}
          </p>
          <p class="text-xs text-muted truncate leading-tight">
            {{ companyName || (quote?.summary?.name ?? '—') }}
          </p>
        </div>
      </NuxtLink>

      <div class="text-right shrink-0 leading-tight tabular-nums">
        <p class="text-sm font-semibold text-highlighted whitespace-nowrap">
          {{ formatPrice(quote?.summary?.price ?? null, quote?.summary?.currency) }}
        </p>
        <p
          class="text-xs"
          :class="changeTextClass"
        >
          {{ formatChange(quote?.summary?.change ?? null) }}
          ({{ formatPct(quote?.summary?.changePct ?? null) }})
        </p>
      </div>

      <UPopover
        mode="click"
        :content="{ align: 'end' }"
      >
        <button
          class="p-1.5 -mr-1.5 rounded-md text-dimmed hover:text-highlighted hover:bg-accented transition-colors cursor-pointer"
          @click.stop
        >
          <UIcon
            name="i-lucide-more-vertical"
            class="size-4"
          />
        </button>
        <template #content>
          <div class="p-1 min-w-40">
            <button
              class="w-full flex items-center gap-2 px-3 py-2 text-sm rounded-md hover:bg-accented text-muted hover:text-highlighted cursor-pointer"
              @click="$emit('remove', ticker)"
            >
              <UIcon
                name="i-lucide-x"
                class="size-4"
              />
              {{ $t('portfolio.actions.remove') }}
            </button>
          </div>
        </template>
      </UPopover>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TickerQuote } from '~/composables/useStockQuotes'

const props = defineProps<{
  ticker: string
  companyName: string
  quote: TickerQuote | null
}>()

defineEmits<{
  remove: [ticker: string]
}>()

const { formatPrice, formatChange, formatPct } = useFormatters()

const changeTextClass = computed(() => {
  const percentChange = props.quote?.summary?.changePct
  if (percentChange == null) return 'text-dimmed'
  return percentChange >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
})
</script>
