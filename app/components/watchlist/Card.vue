<template>
  <div class="relative group rounded-xl bg-elevated border border-transparent hover:border-muted transition-colors overflow-hidden">
    <NuxtLink
      :to="`/stocks/${ticker}`"
      class="block p-4 cursor-pointer"
    >
      <div class="flex items-center gap-2 mb-3 min-w-0 pr-8">
        <StockLogo
          :symbol="ticker"
          :url="summary?.logoUrl ?? null"
          class="size-10! text-sm shrink-0"
        />
        <div class="min-w-0">
          <p class="text-sm font-bold text-highlighted truncate leading-tight">
            {{ ticker }}
          </p>
          <p class="text-xs text-muted truncate leading-tight">
            {{ summary?.name ?? '—' }}
          </p>
        </div>
      </div>

      <div class="flex items-center justify-between mb-3">
        <span class="text-[10px] font-medium text-dimmed uppercase tracking-wider">
          {{ $t('watchlist.columns.change') }}
        </span>
        <span
          class="text-sm font-medium tabular-nums"
          :class="changeTextClass"
        >
          {{ formatPct(summary?.changePct ?? null) }}
        </span>
      </div>

      <div class="flex items-center justify-end">
        <span class="px-3 py-1.5 rounded-full bg-default text-sm font-semibold text-highlighted tabular-nums">
          {{ formatPrice(summary?.price ?? null, summary?.currency) }}
        </span>
      </div>
    </NuxtLink>

    <UPopover
      mode="click"
      :content="{ align: 'end' }"
    >
      <button
        class="absolute top-2 right-2 p-1.5 rounded-md text-dimmed hover:text-highlighted hover:bg-accented transition-colors cursor-pointer"
        @click.stop.prevent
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
            {{ $t('watchlist.actions.remove') }}
          </button>
        </div>
      </template>
    </UPopover>
  </div>
</template>

<script setup lang="ts">
import type { StockSummary } from '~/types/api-models'

const props = defineProps<{
  ticker: string
  summary: StockSummary | null
}>()

defineEmits<{
  remove: [ticker: string]
}>()

const { formatPrice, formatPct } = useFormatters()

const changeTextClass = computed(() => {
  const percentChange = props.summary?.changePct
  if (percentChange == null) return 'text-dimmed'
  return percentChange >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
})
</script>
