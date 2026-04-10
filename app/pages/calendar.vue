<template>
  <div class="p-4 sm:p-6 max-w-[1600px] mx-auto">
    <div class="mb-4">
      <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
        {{ $t('calendar.title') }}
      </h1>
      <p class="text-sm text-muted mt-1">
        {{ $t('calendar.subtitle') }}
      </p>
    </div>

    <ClientOnly>
      <FullCalendar
        ref="calendarRef"
        :options="calendarOptions"
      />

      <template #fallback>
        <TabSkeleton />
      </template>
    </ClientOnly>
  </div>
</template>

<script setup lang="ts">
import FullCalendar from '@fullcalendar/vue3'
import type { CalendarOptions, EventClickArg, EventInput } from '@fullcalendar/core'
import dayGridPlugin from '@fullcalendar/daygrid'
import listPlugin from '@fullcalendar/list'
import luxonPlugin from '@fullcalendar/luxon3'
import { DateTime } from 'luxon'
import type { EarningsCalendar } from '~/types/api-models'

definePageMeta({ layout: 'default' })

const { t, locale } = useI18n()
const { formatCompact, formatRatio } = useFormatters()

// ── Mock data (remove when API deploys) ─────────────────────────────
const USE_MOCK = true

const MOCK_UNIVERSE: { ticker: string, name: string, avgEps: number, avgRevenue: number }[] = [
  { ticker: 'AAPL', name: 'Apple Inc.', avgEps: 1.64, avgRevenue: 90e9 },
  { ticker: 'MSFT', name: 'Microsoft Corporation', avgEps: 2.93, avgRevenue: 62e9 },
  { ticker: 'GOOGL', name: 'Alphabet Inc.', avgEps: 1.64, avgRevenue: 80e9 },
  { ticker: 'AMZN', name: 'Amazon.com Inc.', avgEps: 0.98, avgRevenue: 145e9 },
  { ticker: 'NVDA', name: 'NVIDIA Corporation', avgEps: 5.16, avgRevenue: 26e9 },
  { ticker: 'META', name: 'Meta Platforms Inc.', avgEps: 4.71, avgRevenue: 36e9 },
  { ticker: 'TSLA', name: 'Tesla Inc.', avgEps: 0.73, avgRevenue: 24e9 },
  { ticker: 'BRK.B', name: 'Berkshire Hathaway Inc.', avgEps: 4.42, avgRevenue: 93e9 },
  { ticker: 'JPM', name: 'JPMorgan Chase & Co.', avgEps: 4.33, avgRevenue: 41e9 },
  { ticker: 'V', name: 'Visa Inc.', avgEps: 2.51, avgRevenue: 8.8e9 },
  { ticker: 'WMT', name: 'Walmart Inc.', avgEps: 1.80, avgRevenue: 161e9 },
  { ticker: 'JNJ', name: 'Johnson & Johnson', avgEps: 2.71, avgRevenue: 21e9 },
  { ticker: 'PG', name: 'Procter & Gamble Co.', avgEps: 1.52, avgRevenue: 20e9 },
  { ticker: 'XOM', name: 'Exxon Mobil Corp.', avgEps: 2.06, avgRevenue: 84e9 },
  { ticker: 'KO', name: 'The Coca-Cola Company', avgEps: 0.72, avgRevenue: 11e9 },
  { ticker: 'PEP', name: 'PepsiCo Inc.', avgEps: 2.09, avgRevenue: 22e9 },
  { ticker: 'BAC', name: 'Bank of America Corp.', avgEps: 0.83, avgRevenue: 26e9 },
  { ticker: 'DIS', name: 'The Walt Disney Company', avgEps: 1.22, avgRevenue: 22e9 },
  { ticker: 'NFLX', name: 'Netflix Inc.', avgEps: 4.88, avgRevenue: 9e9 },
  { ticker: 'ORCL', name: 'Oracle Corporation', avgEps: 1.41, avgRevenue: 13e9 },
  { ticker: 'INTC', name: 'Intel Corporation', avgEps: 0.18, avgRevenue: 13e9 },
  { ticker: 'AMD', name: 'Advanced Micro Devices', avgEps: 0.71, avgRevenue: 6e9 },
  { ticker: 'CRM', name: 'Salesforce Inc.', avgEps: 2.29, avgRevenue: 9e9 },
  { ticker: 'ADBE', name: 'Adobe Inc.', avgEps: 4.48, avgRevenue: 5e9 },
  { ticker: 'CSCO', name: 'Cisco Systems Inc.', avgEps: 0.88, avgRevenue: 13e9 },
]

function hash(str: string): number {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function seededRand(seed: number): () => number {
  let s = seed || 1
  return () => {
    s = Math.imul(s ^ (s >>> 15), 2246822507)
    s = Math.imul(s ^ (s >>> 13), 3266489909)
    s ^= s >>> 16
    return (s >>> 0) / 4294967296
  }
}

function generateMockEarnings(from: string, to: string): EarningsCalendar[] {
  const startDt = DateTime.fromISO(from)
  const endDt = DateTime.fromISO(to)
  const todayIso = DateTime.now().toISODate()
  const out: EarningsCalendar[] = []

  for (let d = startDt; d <= endDt; d = d.plus({ days: 1 })) {
    if (d.weekday > 5) continue
    const iso = d.toISODate() as string
    const rand = seededRand(hash(iso))

    const count = 2 + Math.floor(rand() * 5)
    const picked = new Set<number>()
    while (picked.size < count && picked.size < MOCK_UNIVERSE.length) {
      picked.add(Math.floor(rand() * MOCK_UNIVERSE.length))
    }

    const isPast = iso < (todayIso ?? '')

    for (const idx of picked) {
      const stock = MOCK_UNIVERSE[idx]!
      const epsEstimated = +(stock.avgEps * (0.85 + rand() * 0.3)).toFixed(2)
      const revenueEstimated = Math.round(stock.avgRevenue * (0.9 + rand() * 0.2))

      let epsActual: number | null = null
      let revenueActual: number | null = null
      if (isPast) {
        const surprise = (rand() - 0.45) * 0.2
        epsActual = +(epsEstimated * (1 + surprise)).toFixed(2)
        revenueActual = Math.round(revenueEstimated * (1 + (rand() - 0.5) * 0.08))
      }

      const timeRoll = rand()
      const announcementTime = timeRoll < 0.45 ? 'BMO' : timeRoll < 0.9 ? 'AMC' : null

      out.push({
        ticker: stock.ticker,
        stockName: stock.name,
        date: iso,
        epsEstimated,
        epsActual,
        revenueEstimated,
        revenueActual,
        announcementTime,
      })
    }
  }

  return out
}

async function fetchEarnings(from: string, to: string): Promise<EarningsCalendar[]> {
  if (USE_MOCK) {
    await new Promise(r => setTimeout(r, 150))
    return generateMockEarnings(from, to)
  }
  // TODO: Real endpoint
  // const config = useRuntimeConfig()
  // return await $fetch<EarningsCalendar[]>('/earnings-calendar', {
  //   baseURL: config.public.apiBase,
  //   query: { from, to },
  // })
  return []
}

// ── Event transform ─────────────────────────────────────────────────
type Outcome = 'beat' | 'miss' | 'upcoming'

function outcomeOf(row: EarningsCalendar): Outcome {
  if (row.epsActual == null || row.epsEstimated == null) return 'upcoming'
  if (row.epsActual > row.epsEstimated) return 'beat'
  if (row.epsActual < row.epsEstimated) return 'miss'
  return 'upcoming'
}

function toEvents(rows: EarningsCalendar[]): EventInput[] {
  return rows.map(row => ({
    id: `${row.ticker}-${row.date}`,
    title: row.ticker,
    start: row.date,
    allDay: true,
    classNames: [`fc-event-${outcomeOf(row)}`],
    extendedProps: { row },
  }))
}

// ── FullCalendar config ─────────────────────────────────────────────
const calendarRef = ref()

function formatAnnouncementTime(at: string | null) {
  if (!at) return '--'
  const upper = at.toUpperCase()
  if (upper === 'BMO') return t('calendar.time.bmo')
  if (upper === 'AMC') return t('calendar.time.amc')
  if (upper === 'DMH') return t('calendar.time.dmh')
  return at
}

function onEventClick(arg: EventClickArg) {
  arg.jsEvent.preventDefault()
  const row = arg.event.extendedProps.row as EarningsCalendar
  navigateTo(`/stocks/${row.ticker}`)
}

function eventTitleHtml(row: EarningsCalendar) {
  const outcome = outcomeOf(row)
  const eps = outcome === 'upcoming'
    ? (row.epsEstimated != null ? `~${formatRatio(row.epsEstimated)}` : '')
    : (row.epsActual != null ? formatRatio(row.epsActual) : '')
  return { ticker: row.ticker, eps, outcome }
}

const calendarOptions = computed<CalendarOptions>(() => ({
  plugins: [dayGridPlugin, listPlugin, luxonPlugin],
  initialView: 'dayGridMonth',
  locale: locale.value,
  firstDay: 1,
  height: 'auto',
  headerToolbar: {
    left: 'prev,next today',
    center: 'title',
    right: 'dayGridMonth,listWeek',
  },
  buttonText: {
    today: t('calendar.today'),
    month: t('calendar.month'),
    week: t('calendar.week'),
    list: t('calendar.list'),
  },
  dayMaxEvents: 4,
  moreLinkText: n => t('calendar.more', { n }),
  noEventsText: t('calendar.noEarnings'),
  weekends: true,
  fixedWeekCount: false,
  events: async (info, successCallback, failureCallback) => {
    try {
      const from = DateTime.fromJSDate(info.start).toISODate() as string
      const to = DateTime.fromJSDate(info.end).minus({ days: 1 }).toISODate() as string
      const rows = await fetchEarnings(from, to)
      successCallback(toEvents(rows))
    } catch (e) {
      failureCallback(e as Error)
    }
  },
  eventClick: onEventClick,
  eventContent: arg => {
    const row = arg.event.extendedProps.row as EarningsCalendar | undefined
    if (!row) return { html: arg.event.title }
    const parts = eventTitleHtml(row)
    const dot = `<span class="inline-block size-1.5 rounded-full shrink-0 mr-1 align-middle"
      style="background:${parts.outcome === 'beat' ? 'var(--color-success-500)' : parts.outcome === 'miss' ? 'var(--color-error-500)' : 'var(--color-primary-500)'}"></span>`
    return {
      html: `<div class="flex items-center gap-1 min-w-0 truncate">
        ${dot}
        <span class="font-semibold truncate">${parts.ticker}</span>
        ${parts.eps ? `<span class="ml-auto text-[10px] tabular-nums opacity-80">${parts.eps}</span>` : ''}
      </div>`,
    }
  },
  eventDidMount: arg => {
    const row = arg.event.extendedProps.row as EarningsCalendar | undefined
    if (!row) return
    const outcomeLabel = outcomeOf(row) === 'beat'
      ? t('calendar.details.beat')
      : outcomeOf(row) === 'miss'
        ? t('calendar.details.miss')
        : ''
    const tooltip = [
      `${row.ticker} — ${row.stockName}`,
      `${t('calendar.details.time')}: ${formatAnnouncementTime(row.announcementTime)}`,
      `${t('calendar.details.epsEstimated')}: ${row.epsEstimated != null ? formatRatio(row.epsEstimated) : '--'}`,
      `${t('calendar.details.epsActual')}: ${row.epsActual != null ? formatRatio(row.epsActual) : '--'}`,
      `${t('calendar.details.revenueEstimated')}: ${formatCompact(row.revenueEstimated)}`,
      `${t('calendar.details.revenueActual')}: ${formatCompact(row.revenueActual)}`,
      outcomeLabel ? `→ ${outcomeLabel}` : '',
    ].filter(Boolean).join('\n')
    arg.el.setAttribute('title', tooltip)
  },
}))

useSeoMeta({
  title: () => t('calendar.title'),
  description: () => t('calendar.subtitle'),
})
</script>
