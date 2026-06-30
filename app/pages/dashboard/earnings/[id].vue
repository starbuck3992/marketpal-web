<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between gap-3">
      <NuxtLink
        :to="ticker ? `/stocks/${ticker}` : '/dashboard/earnings'"
        class="flex items-center gap-3 min-w-0 cursor-pointer"
      >
        <StockLogo
          v-if="ticker"
          :symbol="ticker"
          :url="logoFor(ticker)"
          class="size-10! text-sm shrink-0"
        />
        <div class="min-w-0">
          <h1 class="text-lg font-bold text-highlighted leading-tight">
            {{ ticker || $t('dashboard.earnings.detail.title') }}
          </h1>
          <p
            v-if="periodLabel"
            class="text-xs text-muted leading-tight"
          >
            {{ periodLabel }}
          </p>
        </div>
      </NuxtLink>

      <UButton
        to="/dashboard/earnings"
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        class="cursor-pointer shrink-0"
      >
        <span class="hidden sm:inline">{{ $t('dashboard.earnings.detail.back') }}</span>
      </UButton>
    </div>

    <!-- No matched report keys → nothing to show -->
    <EmptyState
      v-if="!hasKeys"
      :title="$t('dashboard.earnings.detail.reportUnavailable')"
      :description="$t('dashboard.earnings.detail.reportUnavailableHint')"
      icon="i-lucide-file-x"
    />

    <template v-else>
      <!-- Reported fundamentals (the curated 10-metric snapshot) — named to match
           the earnings card and avoid clashing with the "Key Metrics" accordion. -->
      <section>
        <h2 class="text-sm font-semibold text-highlighted mb-3">
          {{ $t('dashboard.earnings.metricsTitle') }}
        </h2>
        <DashboardReportMetricsGrid
          :data="report.keyMetrics.value"
          :loading="report.keyStatus.value === 'pending'"
        />
      </section>

      <!-- AI analysis — the accordion carries its own "AI analýza" label -->
      <section>
        <DashboardAiAnalysis
          :id="id"
          kind="earnings"
          :available="available"
          :unlocked="unlocked"
        />
      </section>

      <!-- Full report -->
      <section class="space-y-3">
        <h2 class="text-sm font-semibold text-highlighted">
          {{ $t('dashboard.earnings.detail.fullReport') }}
        </h2>
        <div
          v-if="report.fullStatus.value === 'pending'"
          class="space-y-3"
        >
          <USkeleton
            v-for="index in 5"
            :key="index"
            class="h-28 rounded-xl"
          />
        </div>
        <ErrorState
          v-else-if="report.fullStatus.value === 'error'"
          :retry="loadFull"
        />
        <div
          v-else
          class="space-y-3"
        >
          <DashboardReportSection
            v-for="section in fullSections"
            :key="section.key"
            :title="$t(section.titleKey)"
            :data="section.data"
          />
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { ReportPeriodRequest } from '~/types/api-models'

const route = useRoute()
const { t } = useI18n()
const { ensureLogos, logoFor } = useStockLogos()
const report = useEarningsReport()

const id = computed(() => String(route.params.id ?? ''))
const ticker = computed(() => queryString('ticker'))
const fiscalYear = computed(() => {
  const raw = queryString('fy')
  return raw ? Number(raw) : null
})
const period = computed(() => queryString('period'))
const available = computed(() => route.query.available === '1')
const unlocked = computed(() => route.query.unlocked === '1')

const hasKeys = computed(() => !!ticker.value && fiscalYear.value != null && !!period.value)
const periodLabel = computed(() =>
  hasKeys.value ? `${period.value} ${fiscalYear.value}` : '',
)

function queryString(key: string): string {
  const value = route.query[key]
  return typeof value === 'string' ? value : ''
}

function cell(): ReportPeriodRequest {
  return { ticker: ticker.value, fiscalYear: fiscalYear.value as number, period: period.value }
}

// The full-report sections, rendered generically off the keys present. Titles
// mirror the stock-detail tabs. Ratios live under Key Metrics (as on the stock
// detail, whose Key Metrics tab combines key-metrics + ratios) — merge the two
// report objects into one section, so there's no separate "Margins" accordion.
const fullSections = computed(() => {
  const data = report.full.value
  const keyMetrics = data?.keyMetrics
  const ratios = data?.ratios
  const keyMetricsData = (keyMetrics || ratios)
    ? ({ ...(keyMetrics ?? {}), ...(ratios ?? {}) } as Record<string, unknown>)
    : null
  return [
    { key: 'income', titleKey: 'stockDetail.tabs.financials', data: (data?.income ?? null) as Record<string, unknown> | null },
    { key: 'balance', titleKey: 'stockDetail.tabs.balanceSheet', data: (data?.balance ?? null) as Record<string, unknown> | null },
    { key: 'cashFlow', titleKey: 'stockDetail.tabs.cashFlow', data: (data?.cashFlow ?? null) as Record<string, unknown> | null },
    { key: 'keyMetrics', titleKey: 'stockDetail.tabs.keyMetrics', data: keyMetricsData },
  ]
})

function loadFull() {
  if (hasKeys.value) report.loadFull(cell())
}

onMounted(() => {
  if (!hasKeys.value) return
  ensureLogos([ticker.value])
  report.loadKeyMetrics(cell())
  report.loadFull(cell())
})

useSeoMeta({
  title: () => (ticker.value ? `${ticker.value} — ${t('dashboard.earnings.detail.title')}` : t('dashboard.earnings.detail.title')),
})
</script>
