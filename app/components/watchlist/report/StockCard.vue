<template>
  <article class="rounded-xl bg-elevated p-4 sm:p-5 border border-transparent hover:border-muted transition-colors">
    <header class="flex flex-wrap items-center gap-x-3 gap-y-2 mb-3">
      <component
        :is="disableNavigation ? 'div' : NuxtLink"
        :to="disableNavigation ? undefined : `/stocks/${item.ticker}`"
        class="flex items-center gap-3 min-w-0 group"
        :class="disableNavigation ? '' : 'cursor-pointer'"
      >
        <StockLogo
          :symbol="item.ticker"
          :url="metadata?.logoUrl ?? null"
          class="size-10! text-sm shrink-0"
        />
        <div class="min-w-0">
          <p
            class="text-sm font-bold text-highlighted truncate leading-tight"
            :class="disableNavigation ? '' : 'group-hover:text-primary-500'"
          >
            {{ item.ticker }}
          </p>
          <p class="text-xs text-muted truncate leading-tight">
            {{ metadata?.name ?? '—' }}
          </p>
        </div>
      </component>

      <div class="flex items-center gap-2">
        <span
          class="text-sm font-semibold tabular-nums"
          :class="priceChangeClass"
        >
          {{ formatPct(item.priceChangePct) }}
        </span>
        <SentimentBadge :value="item.outlook" />
      </div>
    </header>

    <p class="text-sm text-default leading-relaxed mb-4">
      {{ item.headline }}
    </p>

    <section
      v-if="item.drivers.length > 0"
      class="mb-3"
    >
      <h4 class="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
        {{ t('watchlist.report.drivers') }}
      </h4>
      <ul class="space-y-1.5">
        <li
          v-for="(driver, index) in item.drivers"
          :key="index"
          class="flex items-start gap-2 text-sm text-default"
        >
          <UIcon
            name="i-lucide-dot"
            class="size-5 text-dimmed shrink-0 -mt-0.5"
          />
          <span>{{ driver }}</span>
        </li>
      </ul>
    </section>

    <section v-if="item.watchPoints.length > 0">
      <h4 class="text-xs font-semibold text-muted uppercase tracking-wider mb-2">
        {{ t('watchlist.report.watchPoints') }}
      </h4>
      <ul class="space-y-1.5">
        <li
          v-for="(point, index) in item.watchPoints"
          :key="index"
          class="flex items-start gap-2 text-sm text-default"
        >
          <UIcon
            name="i-lucide-eye"
            class="size-4 text-dimmed shrink-0 mt-0.5"
          />
          <span>{{ point }}</span>
        </li>
      </ul>
    </section>

    <!-- Personalized positioning vs the user's own targets. BE returns it
         only when the user filled metadata on this watchlist stock. -->
    <section
      v-if="item.positioningNote"
      class="mt-4 rounded-lg bg-accented/50 p-3"
    >
      <h4
        class="flex items-center gap-1.5 text-xs font-semibold text-muted uppercase
          tracking-wider mb-1.5"
      >
        <UIcon
          name="i-lucide-target"
          class="size-3.5 shrink-0"
        />
        {{ t('watchlist.report.forYou') }}
      </h4>
      <p class="text-sm text-default leading-relaxed">
        {{ item.positioningNote }}
      </p>
    </section>
  </article>
</template>

<script setup lang="ts">
import { NuxtLink } from '#components'
import type { StockReportItem, StockSummary } from '~/types/api-models'

const props = withDefaults(
  defineProps<{
    item: StockReportItem
    metadata: StockSummary | null
    // Demo / placeholder cards use this to render without a link to the
    // (non-existent) stock detail page.
    disableNavigation?: boolean
  }>(),
  { disableNavigation: false },
)

const { t } = useI18n()
const { formatPct } = useFormatters()

const priceChangeClass = computed(() => {
  if (props.item.priceChangePct >= 0) {
    return 'text-success-600 dark:text-success-400'
  }
  return 'text-error-600 dark:text-error-400'
})
</script>
