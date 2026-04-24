<template>
  <div class="relative group rounded-xl bg-elevated border border-transparent hover:border-muted transition-colors overflow-hidden">
    <NuxtLink
      :to="`/stocks/${ticker}`"
      class="block p-4 cursor-pointer"
    >
      <div class="flex items-center gap-2 mb-3 min-w-0 pr-8">
        <StockLogo
          :symbol="ticker"
          :url="detail?.logoUrl ?? null"
          class="size-10! text-sm shrink-0"
        />
        <div class="min-w-0">
          <p class="text-sm font-bold text-highlighted truncate leading-tight">
            {{ ticker }}
          </p>
          <p class="text-xs text-muted truncate leading-tight">
            {{ detail?.name ?? '—' }}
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
          {{ formatPct(detail?.changePct ?? null) }}
        </span>
      </div>

      <div class="h-10 mb-3">
        <USkeleton
          v-if="!detail && history.length === 0"
          class="w-full h-full"
        />
        <Sparkline
          v-else
          :values="sortedPriceValues"
          :positive="isPriceChangePositive"
        />
      </div>

      <div class="flex items-center justify-end">
        <span class="px-3 py-1.5 rounded-full bg-default text-sm font-semibold text-highlighted tabular-nums">
          {{ formatPrice(detail?.price ?? null, detail?.currency) }}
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
        <div class="p-1 min-w-[160px]">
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
import Sparkline from '~/components/watchlist/Sparkline.vue'
import type { StockDetail, HistoricalPrice } from '~/types/api-models'

const props = defineProps<{
  ticker: string
  detail: StockDetail | null
  history: HistoricalPrice[]
}>()

defineEmits<{
  remove: [ticker: string]
}>()

const { formatPrice, formatPct } = useFormatters()

const sortedPriceValues = computed(() =>
  [...props.history]
    .sort((earlierPoint, laterPoint) => earlierPoint.date.localeCompare(laterPoint.date))
    .map(pricePoint => pricePoint.price),
)

const isPriceChangePositive = computed(() => (props.detail?.changePct ?? 0) >= 0)

const changeTextClass = computed(() =>
  props.detail?.changePct == null
    ? 'text-dimmed'
    : isPriceChangePositive.value
      ? 'text-success-500'
      : 'text-error-500',
)
</script>
