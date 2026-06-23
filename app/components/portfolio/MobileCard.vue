<template>
  <div class="rounded-xl bg-elevated p-4 space-y-3">
    <!-- Header: identity on the left, quote on the right, actions menu -->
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
              {{ $t('watchlist.actions.remove') }}
            </button>
          </div>
        </template>
      </UPopover>
    </div>

    <!-- Collapsible TTM metrics -->
    <div class="pt-3 border-t border-muted">
      <button
        class="w-full flex items-center justify-between cursor-pointer"
        @click="isMetricsExpanded = !isMetricsExpanded"
      >
        <span class="text-[11px] font-medium uppercase tracking-wider text-dimmed">
          {{ $t('stockDetail.ttm.title') }}
        </span>
        <UIcon
          name="i-lucide-chevron-down"
          class="size-4 text-dimmed transition-transform"
          :class="isMetricsExpanded ? 'rotate-180' : ''"
        />
      </button>
      <div
        v-if="isMetricsExpanded"
        class="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-3"
      >
        <div
          v-for="metricConfig in TTM_METRIC_CONFIGS"
          :key="metricConfig.key"
          class="flex items-center justify-between gap-2"
        >
          <span class="text-xs text-muted">
            {{ $t(`watchlist.columns.${metricConfig.key}`) }}
          </span>
          <USkeleton
            v-if="ttmLoading"
            class="h-3.5 w-10"
          />
          <span
            v-else
            class="text-xs font-medium tabular-nums text-highlighted"
          >
            {{ formatTtmValue(metricConfig, ttm) }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TickerQuote } from '~/composables/useStockQuotes'
import type { TtmMetrics } from '~/types/api-models'
import { TTM_METRIC_CONFIGS } from '~/config/ttmMetrics'

const props = defineProps<{
  ticker: string
  companyName: string
  quote: TickerQuote | null
  ttm: TtmMetrics | null
  // True while the TTM batch for this ticker is still in flight.
  ttmLoading: boolean
}>()

defineEmits<{
  remove: [ticker: string]
}>()

const { formatPrice, formatChange, formatPct } = useFormatters()
const { formatTtmValue } = useTtmFormat()

const isMetricsExpanded = ref(false)

const changeTextClass = computed(() => {
  const percentChange = props.quote?.summary?.changePct
  if (percentChange == null) return 'text-dimmed'
  return percentChange >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
})
</script>
