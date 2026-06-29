<template>
  <div class="space-y-3">
    <div
      v-for="row in items"
      :id="`earnings-${row.id}`"
      :key="row.id"
      class="relative rounded-xl bg-elevated p-4 space-y-3 transition-shadow"
      :class="{ 'ring-2 ring-primary-500': highlightedId === row.id }"
    >
      <DashboardReadToggle
        :read="row.isRead"
        class="absolute top-3 right-3 z-10"
        @toggle="() => toggleRead(row)"
      />

      <!-- Header: identity (links to stock) + date / badges -->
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
              {{ row.companyName }}
            </p>
          </div>
        </NuxtLink>

        <div class="flex flex-wrap items-center gap-2 text-xs text-muted">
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
      </div>

      <!-- Body: EPS/Revenue beat (actual vs estimate + surprise) in darker,
           titled tiles, then the 10 report metrics under their own title — the
           two titles + bg contrast keep the beat row apart from the grid. -->
      <div>
        <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed mb-2">
          {{ $t('dashboard.earnings.beatTitle') }}
        </p>
        <div class="grid grid-cols-2 gap-3">
          <div class="rounded-xl border border-default bg-default p-4">
            <DashboardEarningsMetric
              :label="$t('dashboard.earnings.eps')"
              :reported="row.reported"
              :actual="row.epsActual"
              :estimated="row.epsEstimated"
              :surprise-pct="row.epsSurprisePct"
              :format="formatRatio"
            />
          </div>
          <div class="rounded-xl border border-default bg-default p-4">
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
      <div v-if="row.reported && row.fiscalYear && row.period">
        <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed mb-2">
          {{ $t('dashboard.earnings.metricsTitle') }}
        </p>
        <DashboardEarningsReportMetrics
          :ticker="row.ticker"
          :fiscal-year="row.fiscalYear"
          :period="row.period"
        />
      </div>

      <!-- Footer: inline AI analysis, then full-report link below it.
           Only for reported rows — upcoming earnings can't be generated yet. -->
      <div
        v-if="row.reported"
        class="space-y-3 pt-4"
      >
        <DashboardAiAnalysis
          :id="row.id"
          kind="earnings"
          :available="row.aiSummaryAvailable"
          :unlocked="row.aiSummaryUnlocked"
          :mark-unlocked="() => markUnlocked(row)"
        />

        <div
          v-if="row.fiscalYear && row.period"
          class="flex justify-center"
        >
          <UButton
            color="neutral"
            variant="soft"
            trailing-icon="i-lucide-arrow-right"
            class="cursor-pointer"
            @click="openDetail(row)"
          >
            {{ $t('dashboard.earnings.detail.showFull') }}
          </UButton>
        </div>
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
  // Toggle the row's read/unread state (optimistic flip + API call live on the page).
  toggleRead: (row: DashboardEarnings) => void
  // Row id deep-linked from the overview strip → scroll to + briefly highlight.
  expandId?: string | null
}>()

const { t } = useI18n()
const { formatDate, formatRatio, formatCompact } = useFormatters()
const { ensureLogos, logoFor } = useStockLogos()

const highlightedId = ref<string | null>(null)

function announcementLabel(announcementTime: string | null) {
  if (announcementTime === 'bmo') return t('dashboard.earnings.announcement.bmo')
  if (announcementTime === 'amc') return t('dashboard.earnings.announcement.amc')
  return null
}

function openDetail(row: DashboardEarnings) {
  navigateTo({
    path: `/dashboard/earnings/${row.id}`,
    query: {
      ticker: row.ticker,
      fy: row.fiscalYear ?? undefined,
      period: row.period ?? undefined,
      available: row.aiSummaryAvailable ? '1' : '0',
      unlocked: row.aiSummaryUnlocked ? '1' : '0',
    },
  })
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

// Deep-link from the overview strip: scroll to the card + briefly highlight it
// (metrics are already visible, so there is nothing to expand).
watch(
  () => [props.expandId, props.items] as const,
  ([id]) => {
    if (!id || !props.items.some(item => item.id === id)) return
    nextTick(() => {
      const element = document.getElementById(`earnings-${id}`)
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
