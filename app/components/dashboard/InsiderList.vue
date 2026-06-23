<template>
  <div class="space-y-3">
    <div
      v-for="row in items"
      :key="row.id"
      class="rounded-xl bg-elevated p-4"
    >
      <div class="flex items-start justify-between gap-3">
        <NuxtLink
          :to="`/stocks/${row.ticker}`"
          class="flex items-center gap-3 min-w-0 cursor-pointer"
        >
          <StockLogo
            :symbol="row.ticker"
            :url="logoFor(row.ticker)"
            class="size-10! text-sm shrink-0"
          />
          <div class="min-w-0">
            <p class="text-sm font-semibold text-highlighted leading-tight">
              {{ row.ticker }}
            </p>
            <p class="text-xs text-muted truncate leading-tight max-w-44 sm:max-w-xs">
              {{ row.reportingName }}
            </p>
          </div>
        </NuxtLink>

        <DashboardAiSummaryButton
          :id="row.id"
          kind="insider"
          :ticker="row.ticker"
          :available="row.aiSummaryAvailable"
          :unlocked="row.aiSummaryUnlocked"
          :mark-unlocked="() => markUnlocked(row)"
        />
      </div>

      <p
        v-if="row.typeOfOwner"
        class="text-[11px] text-dimmed mt-1 truncate"
      >
        {{ row.typeOfOwner }}
      </p>

      <div class="flex flex-wrap items-center gap-2 mt-2 text-xs">
        <span
          class="inline-flex items-center gap-1 font-medium"
          :style="{ color: categoryColor(row.transactionCategory) }"
        >
          <span
            class="inline-block size-2 rounded-full"
            :style="{ backgroundColor: categoryColor(row.transactionCategory) }"
          />
          {{ $t(`stockDetail.insiders.cat.${row.transactionCategory}`) }}
        </span>
        <span class="text-dimmed">·</span>
        <span class="text-muted">{{ $t('dashboard.insider.form', { type: row.formTypeBase }) }}</span>
        <span class="text-dimmed">·</span>
        <span class="text-muted">{{ formatDate(row.transactionDate) }}</span>
      </div>

      <div class="flex items-end justify-between gap-3 mt-3 pt-3 border-t border-muted">
        <div>
          <p class="text-[11px] uppercase tracking-wider text-dimmed">
            {{ $t('dashboard.insider.shares') }}
          </p>
          <p class="text-sm font-semibold text-highlighted tabular-nums">
            {{ formatInteger(row.securitiesTransacted) }}
            <span class="text-xs font-normal text-muted">{{ acquisitionLabel(row.acquisitionOrDisposition) }}</span>
          </p>
        </div>
        <div class="text-right">
          <p class="text-[11px] uppercase tracking-wider text-dimmed">
            {{ $t('dashboard.insider.value') }}
          </p>
          <p class="text-sm font-semibold text-highlighted tabular-nums">
            <!-- §10 #1: never show "$0" — non-open-market lines carry no price. -->
            {{ row.price > 0 ? formatCompact(row.transactionValue, 'USD') : '—' }}
          </p>
        </div>
        <a
          :href="row.url"
          target="_blank"
          rel="noopener"
          class="shrink-0 text-dimmed hover:text-primary-500 transition-colors"
          :title="$t('dashboard.insider.openFiling')"
          @click.stop
        >
          <UIcon
            name="i-lucide-external-link"
            class="size-4"
          />
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { DashboardInsider } from '~/types/api-models'
import { CATEGORY_COLORS, type InsiderCategory } from '~/composables/useInsiderData'

const props = defineProps<{
  items: DashboardInsider[]
  // Optimistic flip after unlock/generate. For insider this flips every
  // same-day row of the stock (shared summary), handled by the page.
  markUnlocked: (row: DashboardInsider) => void
}>()

const { t } = useI18n()
const { formatDate, formatInteger, formatCompact } = useFormatters()
const { ensureLogos, logoFor } = useStockLogos()

// Resolve real logos by ticker (the dashboard DTOs carry no logoUrl), batched
// via /stocks?tickers= and shared with the watchlist/portfolio logo cache.
watch(
  () => props.items,
  items => {
    if (items?.length) ensureLogos(items.map(item => item.ticker))
  },
  { immediate: true },
)

function categoryColor(category: string) {
  return CATEGORY_COLORS[category as InsiderCategory] ?? CATEGORY_COLORS.Other
}

function acquisitionLabel(acquisitionOrDisposition: string) {
  return acquisitionOrDisposition === 'A'
    ? t('dashboard.insider.acquired')
    : t('dashboard.insider.disposed')
}
</script>
