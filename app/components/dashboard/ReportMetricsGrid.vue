<template>
  <div>
    <div
      v-if="loading"
      class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
    >
      <div
        v-for="index in REPORT_METRICS.length"
        :key="index"
        class="skeleton-loader rounded-xl border border-default min-h-[4.5rem]"
      />
    </div>

    <!-- fiscalYear/period missing, or every cell came back data:null -->
    <p
      v-else-if="unavailable"
      class="text-sm text-muted text-center py-6 rounded-xl bg-elevated"
    >
      {{ $t('dashboard.earnings.detail.reportUnavailable') }}
    </p>

    <div
      v-else
      class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 animate-fade-in"
    >
      <div
        v-for="row in rows"
        :key="row.key"
        class="flex flex-col justify-center rounded-xl border border-default px-3 py-2.5 min-h-[4.5rem]"
        :class="tileBg"
      >
        <p class="text-[11px] text-dimmed truncate">
          {{ $t(`dashboard.earnings.metrics.${row.key}`) }}
        </p>
        <p class="text-sm font-semibold text-highlighted tabular-nums mt-0.5">
          {{ row.valueText }}
        </p>
        <p
          v-if="row.showYoy"
          class="text-[11px] font-medium tabular-nums"
          :class="yoyClass(row.yoy)"
        >
          {{ row.yoy == null ? '—' : `${$t('dashboard.earnings.metrics.yoy')} ${formatPct(row.yoy)}` }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { ReportKeyMetricsData } from '~/composables/useEarningsReport'
import {
  REPORT_METRICS,
  type ReportMetricConfig,
  type ReportMetricType,
} from '~/config/reportMetrics'

const props = defineProps<{
  data: ReportKeyMetricsData | null
  loading?: boolean
  // Tile fill: `bg-accented` on a card surface (list — pops off the elevated
  // card), `bg-elevated` on a darker/base surface (detail page). Defaults to
  // the detail look.
  tileClass?: string
}>()

const { formatCompact, formatRatio, formatPercent, formatPct } = useFormatters()

const tileBg = computed(() => props.tileClass ?? 'bg-elevated')

// Map each metric's endpoint to the statement object that holds its fields.
const dataByType = computed<Record<ReportMetricType, Record<string, unknown> | null>>(() => ({
  'income-statements': (props.data?.income ?? null) as Record<string, unknown> | null,
  'ratios': (props.data?.ratios ?? null) as Record<string, unknown> | null,
  'cash-flow-statements': (props.data?.cashFlow ?? null) as Record<string, unknown> | null,
  'key-metrics': (props.data?.keyMetrics ?? null) as Record<string, unknown> | null,
}))

const unavailable = computed(() =>
  !props.data
  || Object.values(dataByType.value).every(statement => statement == null),
)

function formatValue(config: ReportMetricConfig, raw: unknown, currency: string | undefined) {
  const value = typeof raw === 'number' ? raw : null
  if (value == null) return '--'
  if (config.format === 'compact') return formatCompact(value, currency)
  if (config.format === 'pct') return formatPercent(value * 100)
  return formatRatio(value)
}

const rows = computed(() =>
  REPORT_METRICS.map(config => {
    const statement = dataByType.value[config.type]
    const currency = (statement?.reportedCurrency as string | undefined) ?? undefined
    const yoyRaw = statement?.[config.yoyField]
    return {
      key: config.key,
      valueText: formatValue(config, statement?.[config.field], currency),
      yoy: typeof yoyRaw === 'number' ? yoyRaw : null,
      showYoy: config.showYoy,
    }
  }),
)

function yoyClass(yoy: number | null) {
  if (yoy == null) return 'text-dimmed'
  return yoy >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
}
</script>
