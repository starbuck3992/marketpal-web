<template>
  <div>
    <USkeleton
      v-if="status === 'pending' || status === 'idle'"
      class="h-[380px] w-full rounded-lg"
    />
    <template v-else>
      <div
        v-if="usingMock"
        class="flex justify-end mb-1"
      >
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-warning-100 text-warning-700 dark:bg-warning-900 dark:text-warning-300 text-[10px] font-medium">
          <UIcon
            name="i-lucide-flask-conical"
            class="size-3"
          />
          {{ $t('investors.trackRecord.demo') }}
        </span>
      </div>
      <DeferredChart
        :option="option"
        height="380px"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import type { InvestorListItem, PagedList } from '~/types/api-models'
import type { FetchStatus } from '~/composables/useInvestors'

// ── TEMPORARY mock data ──────────────────────────────────────────────
// Sample (name, [trackRecordYears, annual % outperformance vs S&P 500]) so the
// chart is visible before the BE exposes `trackRecordYears` /
// `perfVsSpySinceInception` on the list item. Auto-replaced by real data once
// available. Remove this block (and the `usingMock` fallback) then.
const MOCK_TRACK_RECORD: { name: string, value: [number, number] }[] = [
  { name: 'Li Lu', value: [12, 24.3] },
  { name: 'Carl Icahn', value: [43, 21.5] },
  { name: 'Joel Greenblatt', value: [9, 20.0] },
  { name: 'Eddie Lampert', value: [16, 19.0] },
  { name: 'Peter Lynch', value: [13, 17.5] },
  { name: 'Rick Geurin', value: [18, 16.5] },
  { name: 'Charlie Munger', value: [13, 16.0] },
  { name: 'Allen Mecham', value: [9, 16.0] },
  { name: 'Bruce Berkowitz', value: [11, 14.5] },
  { name: 'Stan Perlmeter', value: [18, 14.0] },
  { name: 'Norbert Lou', value: [7, 12.5] },
  { name: 'Nick Sleep', value: [12, 12.0] },
  { name: 'Shelby Davis', value: [47, 11.0] },
  { name: 'George Soros', value: [40, 10.0] },
  { name: 'Warren Buffett', value: [59, 9.5] },
  { name: 'Seth Klarman', value: [26, 9.2] },
  { name: 'Howard Marks', value: [22, 9.0] },
  { name: 'David Einhorn', value: [26, 8.6] },
  { name: 'Prem Watsa', value: [39, 7.5] },
  { name: 'Walter Schloss', value: [45, 7.5] },
  { name: 'Mohnish Pabrai', value: [24, 7.0] },
  { name: 'John Neff', value: [31, 5.0] },
  { name: 'Bill Miller', value: [14, 5.0] },
  { name: 'Bill Ackman', value: [21, 5.0] },
  { name: 'Tom Russo', value: [26, 4.5] },
  { name: 'Mario Gabelli', value: [47, 4.5] },
  { name: 'Philip Carrett', value: [55, 4.0] },
  { name: 'Ray Dalio', value: [31, 3.5] },
  { name: 'Guy Spier', value: [27, 3.0] },
  { name: 'Chris Davis', value: [56, 1.0] },
]
// ─────────────────────────────────────────────────────────────────────

const { $api } = useNuxtApp()
const { t } = useI18n()
const { colors, axisLabel, splitLine } = useChartTheme()

const investors = ref<InvestorListItem[]>([])
const status = ref<FetchStatus>('idle')

async function fetchAll() {
  status.value = 'pending'
  try {
    // All featured investors (not just the current list page) in one shot.
    const res = await $api<PagedList<InvestorListItem>>('/investors', {
      query: { featured: true, page: 1, pageSize: 100, orderBy: 'aum desc' },
    })
    investors.value = res.items ?? []
    status.value = 'success'
  } catch {
    investors.value = []
    status.value = 'error'
  }
}

// Real points: investors with both the track-record length (X) and the
// annualized outperformance vs S&P 500 (Y). Sanity-bounded: the BE has shipped
// broken sinceInception values (±10¹²% compounding overflows) that would
// squash the whole axis — anything beyond ±100%/yr annualized outperformance
// is not plausible data, so it's dropped rather than plotted.
const MAX_PLAUSIBLE_ANNUAL_OUTPERFORMANCE = 100
const realPoints = computed(() =>
  investors.value
    .filter(i =>
      i.trackRecordYears != null
      && i.perfVsSpySinceInception != null
      && Math.abs(i.perfVsSpySinceInception) <= MAX_PLAUSIBLE_ANNUAL_OUTPERFORMANCE
      && i.trackRecordYears >= 0 && i.trackRecordYears <= 80,
    )
    .map(i => ({
      name: i.displayName,
      value: [i.trackRecordYears as number, i.perfVsSpySinceInception as number] as [number, number],
    })),
)

const usingMock = computed(() => realPoints.value.length === 0)
const points = computed(() => (usingMock.value ? MOCK_TRACK_RECORD : realPoints.value))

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
