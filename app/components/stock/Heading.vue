<template>
  <div class="animate-fade-in">
    <div class="flex items-center gap-3">
      <StockLogo
        :url="stock.logoUrl"
        :symbol="stock.ticker"
        class="size-10 sm:size-12 text-base"
      />
      <div>
        <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
          {{ stock.name }}
        </h1>
        <span class="text-sm text-dimmed">{{ stock.ticker }} &middot; {{ stock.exchange }}</span>
      </div>
    </div>

    <div class="mt-4">
      <p class="text-4xl font-bold text-highlighted tracking-tight">
        {{ formatPrice(stock.price, stock.currency) }}
      </p>
      <div class="flex items-center gap-2 mt-1">
        <span
          :class="isPositive
            ? 'text-success-600 dark:text-success-400'
            : 'text-error-600 dark:text-error-400'
          "
          class="text-base font-medium"
        >
          {{ formatChange(stock.change) }} ({{ formatPct(stock.changePct) }})
        </span>
        <span class="text-sm text-dimmed">{{ $t('stockDetail.today') }}</span>
      </div>
    </div>

    <div class="flex flex-wrap gap-6 mt-5 pt-4 border-t border-muted">
      <StockStatItem
        :label="$t('stockDetail.marketCap')"
        icon="i-lucide-bar-chart-3"
        :value="formatCompact(stock.marketCap, stock.currency)"
      />
      <StockStatItem
        v-if="stock.sector"
        :label="$t('stockDetail.sector')"
        icon="i-lucide-layers"
        :value="stock.sector"
      />
      <StockStatItem
        v-if="stock.industry"
        :label="$t('stockDetail.industry')"
        icon="i-lucide-factory"
        :value="stock.industry"
        class="hidden sm:block"
      />
      <StockStatItem
        v-if="stock.ceo"
        :label="$t('stockDetail.ceo')"
        icon="i-lucide-user"
        :value="stock.ceo"
        class="hidden sm:block"
      />
      <StockStatItem
        v-if="stock.employees"
        :label="$t('stockDetail.employees')"
        icon="i-lucide-users"
        :value="formatInteger(stock.employees)"
        class="hidden md:block"
      />
      <StockStatItem
        v-if="stock.country"
        :label="$t('stockDetail.country')"
        icon="i-lucide-globe"
        :value="stock.country"
      >
        <UIcon
          :name="`circle-flags:${stock.country.toLowerCase()}`"
          class="size-4"
        />
        {{ stock.country }}
      </StockStatItem>
      <StockStatItem
        v-if="stock.website"
        :label="$t('stockDetail.website')"
        icon="i-lucide-link"
        :value="stock.website"
        class="hidden md:block"
      >
        <a
          :href="stock.website"
          target="_blank"
          class="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 hover:underline"
        >
          {{ stock.website }}
        </a>
      </StockStatItem>
      <StockStatItem
        :label="$t('stockDetail.exchange')"
        icon="i-lucide-landmark"
        :value="stock.exchangeFullName"
        class="hidden sm:block"
      />
    </div>

    <div
      v-if="stock.description"
      class="mt-4"
    >
      <p
        class="text-sm text-muted leading-relaxed"
        :class="{ 'line-clamp-2': !showFullDescription }"
      >
        {{ stock.descriptionCs || stock.description }}
      </p>
      <button
        class="text-xs text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300 mt-1 cursor-pointer"
        @click="showFullDescription = !showFullDescription"
      >
        {{ showFullDescription ? $t('stockDetail.showLess') : $t('stockDetail.showMore') }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { StockDetail } from '~/types/api-models'

const props = defineProps<{ stock: StockDetail }>()
const { formatPrice, formatChange, formatPct, formatCompact, formatInteger } = useFormatters()
const isPositive = computed(() => (props.stock.change ?? 0) >= 0)
const showFullDescription = ref(false)
</script>
