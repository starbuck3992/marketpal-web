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
              {{ row.companyName }}
            </p>
          </div>
        </NuxtLink>

        <DashboardAiSummaryButton
          :id="row.id"
          kind="earnings"
          :ticker="row.ticker"
          :available="row.aiSummaryAvailable"
          :unlocked="row.aiSummaryUnlocked"
          :mark-unlocked="() => markUnlocked(row)"
        />
      </div>

      <div class="flex flex-wrap items-center gap-2 mt-2 text-xs text-muted">
        <span class="inline-flex items-center gap-1">
          <UIcon
            name="i-lucide-calendar"
            class="size-3.5"
          />
          {{ formatDate(row.date) }}
        </span>
        <UBadge
          v-if="announcementLabel(row.announcementTime)"
          color="neutral"
          variant="subtle"
          size="sm"
        >
          {{ announcementLabel(row.announcementTime) }}
        </UBadge>
        <UBadge
          :color="row.reported ? 'success' : 'neutral'"
          variant="subtle"
          size="sm"
        >
          {{ row.reported ? $t('dashboard.earnings.status.reported') : $t('dashboard.earnings.status.upcoming') }}
        </UBadge>
      </div>

      <div class="grid grid-cols-2 gap-3 mt-3">
        <DashboardEarningsMetric
          :label="$t('dashboard.earnings.eps')"
          :reported="row.reported"
          :actual="row.epsActual"
          :estimated="row.epsEstimated"
          :surprise-pct="row.epsSurprisePct"
          :format="formatRatio"
        />
        <DashboardEarningsMetric
          :label="$t('dashboard.earnings.revenue')"
          :reported="row.reported"
          :actual="row.revenueActual"
          :estimated="row.revenueEstimated"
          :surprise-pct="row.revenueSurprisePct"
          :format="(value) => formatCompact(value)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { DashboardEarnings } from '~/types/api-models'

const props = defineProps<{
  items: DashboardEarnings[]
  // Optimistic local flip after an unlock/generate succeeds (the page owns the
  // items ref, so mutating the row here is safe).
  markUnlocked: (row: DashboardEarnings) => void
}>()

const { t } = useI18n()
const { formatDate, formatRatio, formatCompact } = useFormatters()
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

function announcementLabel(announcementTime: string | null) {
  if (announcementTime === 'bmo') return t('dashboard.earnings.announcement.bmo')
  if (announcementTime === 'amc') return t('dashboard.earnings.announcement.amc')
  return null
}
</script>
