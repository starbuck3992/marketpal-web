<template>
  <div>
    <USkeleton
      v-if="status === 'pending' || status === 'idle'"
      class="h-[380px] w-full rounded-lg"
    />
    <DeferredChart
      v-else-if="points.length"
      :option="option"
      height="380px"
    />
    <p
      v-else
      class="text-xs text-dimmed py-10 text-center"
    >
      {{ $t('investors.trackRecord.empty') }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { InvestorListItem, PagedList } from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

const { $api } = useNuxtApp()
const { t } = useI18n()
const { colors, axisLabel, splitLine } = useChartTheme()

const investors = ref<InvestorListItem[]>([])
const status = ref<FetchStatus>('idle')

async function fetchAll() {
  status.value = 'pending'
  try {
    // ALL tracked investors we've synced — the featured list PLUS previously-featured
    // filers whose data is still in the DB — so the scatter shows every dot, not just
    // the starred 10. slim: skip the expensive top-positions / QoQ-YoY enrichment.
    const res = await $api<PagedList<InvestorListItem>>('/investors', {
      query: { tracked: true, page: 1, pageSize: 100, orderBy: 'aum desc', slim: true },
    })
    investors.value = res.items ?? []
    status.value = 'success'
  } catch {
    investors.value = []
    status.value = 'error'
  }
}

// Real points: track-record length (X) vs AVERAGE outperformance per year (Y).
// `perfVsSpySinceInception` is the CUMULATIVE percentage-point gap since
// inception — divide by years to get the per-year average the labels promise.
// Sanity bounds: ≥1y of history (dividing by a fraction of a year makes noise
// look heroic) and ±100pp/yr (the BE has shipped broken sinceInception values).
const MAX_PLAUSIBLE_ANNUAL_OUTPERFORMANCE = 100
const realPoints = computed(() =>
  investors.value
    .filter(i =>
      i.trackRecordYears != null
      && i.perfVsSpySinceInception != null
      && i.trackRecordYears >= 1 && i.trackRecordYears <= 80
      && Math.abs(i.perfVsSpySinceInception / i.trackRecordYears) <= MAX_PLAUSIBLE_ANNUAL_OUTPERFORMANCE,
    )
    .map(i => ({
      name: i.displayName,
      value: [
        i.trackRecordYears as number,
        Math.round((i.perfVsSpySinceInception as number) / (i.trackRecordYears as number) * 10) / 10,
      ] as [number, number],
    })),
)

// Real BE data only — no demo fallback. Empty until filers expose
// trackRecordYears / perfVsSpySinceInception, and the chart shows its empty state.
const points = computed(() => realPoints.value)

const option = computed<ECOption>(() => ({
  // Extra top for the y-axis title, extra right so edge points + their
  // right-positioned name labels don't clip at the canvas boundary.
  grid: { left: 8, right: 72, top: 36, bottom: 40, containLabel: true },
  tooltip: {
    trigger: 'item',
    confine: true,
    formatter: (params: unknown) => {
      const p = params as { data: { name: string, value: [number, number] } }
      const [years, perf] = p.data.value
      return `<div style="font-size:12px"><b>${p.data.name}</b><br/>${t('investors.trackRecord.years', { count: years })}<br/>${perf >= 0 ? '+' : ''}${perf.toFixed(1)}% ${t('investors.trackRecord.vsSpy')}</div>`
    },
  },
  xAxis: {
    type: 'value',
    name: t('investors.trackRecord.xAxis'),
    nameLocation: 'middle',
    nameGap: 28,
    nameTextStyle: { fontSize: 11, color: axisLabel.value },
    min: 0,
    // Headroom past the right-most point so it (and its label) sits inside
    // the plot instead of on the edge.
    max: (value: { max: number }) => Math.ceil(value.max * 1.15),
    axisLabel: { fontSize: 10, color: axisLabel.value },
    splitLine: { lineStyle: { color: splitLine.value } },
  },
  yAxis: {
    type: 'value',
    name: t('investors.trackRecord.yAxis'),
    nameLocation: 'end',
    nameTextStyle: { fontSize: 10, color: axisLabel.value, align: 'left' },
    // Vertical headroom so extreme points don't touch the grid edges.
    boundaryGap: ['15%', '15%'],
    axisLabel: { fontSize: 10, color: axisLabel.value, formatter: (v: number) => `${v}%` },
    splitLine: { lineStyle: { color: splitLine.value } },
  },
  series: [
    {
      type: 'scatter',
      symbolSize: 12,
      itemStyle: { color: colors.growth, opacity: 0.85, borderColor: '#fff', borderWidth: 1 },
      label: {
        show: true,
        formatter: (p: unknown) => (p as { data: { name: string } }).data.name,
        position: 'right',
        fontSize: 9,
        color: axisLabel.value,
      },
      labelLayout: { hideOverlap: true, moveOverlap: 'shiftY' },
      emphasis: {
        focus: 'self',
        label: { show: true, fontSize: 11, fontWeight: 'bold' },
        itemStyle: { opacity: 1 },
      },
      // Zero line = matched the S&P 500; above it = outperformed.
      markLine: {
        silent: true,
        symbol: 'none',
        lineStyle: { color: splitLine.value, type: 'dashed' },
        data: [{ yAxis: 0 }],
      },
      data: points.value,
    },
  ],
  animation: true,
  animationDuration: 400,
}))

onMounted(fetchAll)
</script>
