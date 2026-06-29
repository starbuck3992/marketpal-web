<template>
  <div class="space-y-3">
    <div
      v-for="row in items"
      :id="`insider-${row.id}`"
      :key="row.id"
      class="relative rounded-xl bg-elevated p-4 space-y-3 transition-shadow"
      :class="{ 'ring-2 ring-primary-500': highlightedId === row.id }"
    >
      <DashboardReadToggle
        :read="row.isRead"
        class="absolute top-3 right-3 z-10"
        @toggle="() => toggleRead(row)"
      />

      <!-- Header: identity (links to stock) + role + category/form/date + stats -->
      <div class="space-y-2">
        <NuxtLink
          :to="`/stocks/${row.ticker}`"
          class="flex items-center gap-3 min-w-0 w-fit cursor-pointer"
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

        <p
          v-if="row.typeOfOwner"
          class="text-[11px] text-dimmed truncate"
        >
          {{ row.typeOfOwner }}
        </p>

        <div class="flex flex-wrap items-center gap-2 text-xs">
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

        <div class="flex items-end gap-4 pt-2 border-t border-muted">
          <div>
            <p class="text-[11px] uppercase tracking-wider text-dimmed">
              {{ $t('dashboard.insider.shares') }}
            </p>
            <p class="text-sm font-semibold text-highlighted tabular-nums">
              {{ formatInteger(row.securitiesTransacted) }}
              <span class="text-xs font-normal text-muted">{{ acquisitionLabel(row.acquisitionOrDisposition) }}</span>
            </p>
          </div>
          <div v-if="row.percentageOfHoldings != null">
            <p class="text-[11px] uppercase tracking-wider text-dimmed">
              {{ $t('dashboard.insider.pctHoldings') }}
            </p>
            <p class="text-sm font-semibold text-highlighted tabular-nums">
              {{ formatPercent(row.percentageOfHoldings) }}
            </p>
          </div>
          <div>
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
            class="shrink-0 ml-auto text-dimmed hover:text-primary-500 transition-colors"
            :title="$t('dashboard.insider.openFiling')"
          >
            <UIcon
              name="i-lucide-external-link"
              class="size-4"
            />
          </a>
        </div>
      </div>

      <!-- Price chart marking the trade (always visible, lazy on scroll) -->
      <DashboardInsiderTradeChart
        :ticker="row.ticker"
        :trade="row"
      />

      <dl class="grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
        <div>
          <dt class="text-[11px] uppercase tracking-wider text-dimmed">
            {{ $t('dashboard.insider.sharesOwned') }}
          </dt>
          <dd class="font-medium text-highlighted tabular-nums">
            {{ formatInteger(row.securitiesOwned) }}
          </dd>
        </div>
        <div>
          <dt class="text-[11px] uppercase tracking-wider text-dimmed">
            {{ $t('dashboard.insider.ownership') }}
          </dt>
          <dd class="font-medium text-highlighted">
            {{ ownershipLabel(row.directOrIndirect) }}
          </dd>
        </div>
        <div v-if="row.securityName">
          <dt class="text-[11px] uppercase tracking-wider text-dimmed">
            {{ $t('dashboard.insider.security') }}
          </dt>
          <dd class="font-medium text-highlighted truncate">
            {{ row.securityName }}
          </dd>
        </div>
      </dl>

      <!-- Inline AI analysis -->
      <div class="pt-4">
        <DashboardAiAnalysis
          :id="row.id"
          kind="insider"
          :available="row.aiSummaryAvailable"
          :unlocked="row.aiSummaryUnlocked"
          :mark-unlocked="() => markUnlocked(row)"
        />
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
  // Toggle the row's read/unread state (optimistic flip + API call live on the page).
  toggleRead: (row: DashboardInsider) => void
  // Row id deep-linked from the overview strip → scroll to + briefly highlight.
  expandId?: string | null
}>()

const { t } = useI18n()
const { formatDate, formatInteger, formatCompact, formatPercent } = useFormatters()
const { ensureLogos, logoFor } = useStockLogos()

const highlightedId = ref<string | null>(null)

function categoryColor(category: string) {
  return CATEGORY_COLORS[category as InsiderCategory] ?? CATEGORY_COLORS.Other
}

function acquisitionLabel(acquisitionOrDisposition: string) {
  return acquisitionOrDisposition === 'A'
    ? t('dashboard.insider.acquired')
    : t('dashboard.insider.disposed')
}

function ownershipLabel(directOrIndirect: string) {
  return directOrIndirect === 'D'
    ? t('dashboard.insider.direct')
    : t('dashboard.insider.indirect')
}

// Resolve real logos by ticker (the dashboard DTOs carry no logoUrl), batched
// via /stocks?tickers= and shared with the watchlist/portfolio logo cache.
watch(
  () => props.items,
  items => {
    if (items?.length) ensureLogos(items.map(item => item.ticker))
  },
  { immediate: true },
)

// Deep-link from the overview strip: scroll to the card + briefly highlight it.
watch(
  () => [props.expandId, props.items] as const,
  ([id]) => {
    if (!id || !props.items.some(item => item.id === id)) return
    nextTick(() => {
      const element = document.getElementById(`insider-${id}`)
      if (!element) return
      element.scrollIntoView({ behavior: 'smooth', block: 'center' })
      highlightedId.value = id
      setTimeout(() => {
        if (highlightedId.value === id) highlightedId.value = null
      }, 2000)
    })
  },
  { immediate: true },
)
</script>
