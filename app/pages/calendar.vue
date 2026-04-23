<template>
  <div class="p-4 sm:p-6">
    <div class="mb-4">
      <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
        {{ $t('calendar.title') }}
      </h1>
      <p class="text-sm text-muted mt-1">
        {{ $t('calendar.subtitle') }}
      </p>
    </div>

    <div class="flex items-center gap-2 mb-3">
      <button
        class="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5
          rounded-lg cursor-pointer transition-colors"
        :class="showFavoritesOnly
          ? 'bg-primary-500/10 text-primary-500'
          : 'bg-elevated text-muted hover:text-highlighted'"
        @click="toggleFavoritesFilter"
      >
        <UIcon
          name="i-lucide-star"
          class="size-3.5"
        />
        {{ $t('calendar.favoritesFilter') }}
      </button>
      <UTooltip :text="$t('calendar.favoritesFilterHelp')">
        <UIcon
          name="i-lucide-info"
          class="size-3.5 text-dimmed cursor-help"
        />
      </UTooltip>
    </div>

    <ClientOnly>
      <div class="relative">
        <Transition
          enter-active-class="transition-opacity duration-200"
          leave-active-class="transition-opacity duration-200"
          enter-from-class="opacity-0"
          leave-to-class="opacity-0"
        >
          <div
            v-if="loading"
            class="absolute inset-0 z-10 flex items-center justify-center
              bg-[var(--ui-bg)]/60 backdrop-blur-[1px]"
          >
            <UIcon
              name="i-lucide-loader-2"
              class="size-8 text-primary-500 animate-spin"
            />
          </div>
        </Transition>

        <FullCalendar
          ref="calendarRef"
          :options="calendarOptions"
        >
          <template #eventContent="arg">
            <CalendarEvent
              v-if="arg.event.extendedProps.row"
              :row="arg.event.extendedProps.row"
            />
            <div
              v-else-if="arg.event.extendedProps.moreCount"
              class="flex items-center justify-center w-full text-xs font-semibold
                text-muted hover:text-highlighted"
            >
              <span class="sm:hidden">+{{ arg.event.extendedProps.moreCount }}</span>
              <span class="hidden sm:inline">
                {{ $t('calendar.more', arg.event.extendedProps.moreCount,
                      { named: { n: arg.event.extendedProps.moreCount } }) }}
              </span>
            </div>
            <span v-else>{{ arg.event.title }}</span>
          </template>
        </FullCalendar>
      </div>

      <template #fallback>
        <TabSkeleton />
      </template>
    </ClientOnly>

    <UModal
      v-model:open="dayModalOpen"
      :title="dayModalTitle"
    >
      <template #body>
        <div
          v-if="dayModalLoading"
          class="flex items-center justify-center py-10"
        >
          <UIcon
            name="i-lucide-loader-2"
            class="size-6 text-primary-500 animate-spin"
          />
        </div>
        <ul
          v-else-if="dayModalRows?.length"
          class="divide-y divide-[var(--ui-border-muted)]"
        >
          <li
            v-for="row in dayModalRows"
            :key="`${row.ticker}-${row.date}`"
            class="-mx-2 rounded cursor-pointer
              hover:bg-[var(--ui-bg-accented)]"
            @click="goToStock(row.ticker)"
          >
            <CalendarEvent
              :row="row"
              :detailed="isMobile"
              class="py-3 px-2"
            />
          </li>
        </ul>
        <EmptyState
          v-else
          icon="i-lucide-calendar-x"
        />
      </template>
    </UModal>
  </div>
</template>

<script setup lang="ts">
import FullCalendar from '@fullcalendar/vue3'
import type { CalendarOptions, EventInput } from '@fullcalendar/core'
import dayGridPlugin from '@fullcalendar/daygrid'
import listPlugin from '@fullcalendar/list'
import luxonPlugin from '@fullcalendar/luxon3'
import { DateTime } from 'luxon'
import { useMediaQuery } from '@vueuse/core'
import type { EarningsCalendar, EarningsCalendarDay } from '~/types/api-models'

definePageMeta({ layout: 'default' })

const { t, locale } = useI18n()
const { $api } = useNuxtApp()
const loading = ref(true)
const isMobile = useMediaQuery('(max-width: 640px)')
const calendarRef = ref<InstanceType<typeof FullCalendar> | null>(null)

const { favorites, initialized: favoritesReady, fetch: fetchFavorites } = useFavorites()
const showFavoritesOnly = ref(true)

if (import.meta.client) {
  fetchFavorites().then(() => {
    calendarRef.value?.getApi().refetchEvents()
  })
}

async function toggleFavoritesFilter() {
  showFavoritesOnly.value = !showFavoritesOnly.value
  if (showFavoritesOnly.value && !favoritesReady.value) {
    await fetchFavorites()
  }
  calendarRef.value?.getApi().refetchEvents()
}

const DAILY_LIMIT = 4

async function fetchEarnings(from: string, to: string) {
  if (showFavoritesOnly.value && favorites.value.size === 0) return []
  const query: Record<string, unknown> = { from, to, limit: DAILY_LIMIT }
  if (showFavoritesOnly.value) {
    query.tickers = [...favorites.value]
  }
  return await $api<EarningsCalendarDay[]>('/earnings-calendar', { query })
}

const dayModalOpen = ref(false)
const dayModalDate = ref<string | null>(null)
const dayModalRows = ref<EarningsCalendar[] | null>(null)
const dayModalLoading = ref(false)

const dayModalTitle = computed(() => {
  if (!dayModalDate.value) return ''
  return DateTime.fromISO(dayModalDate.value)
    .setLocale(locale.value)
    .toLocaleString(DateTime.DATE_FULL)
})

function goToStock(ticker: string) {
  dayModalOpen.value = false
  navigateTo(`/stocks/${ticker}`)
}

async function openDay(date: string) {
  dayModalOpen.value = true
  dayModalDate.value = date
  dayModalRows.value = null
  dayModalLoading.value = true
  try {
    const query: Record<string, unknown> = { from: date, to: date, limit: 1000 }
    if (showFavoritesOnly.value) {
      query.tickers = [...favorites.value]
    }
    const days = await $api<EarningsCalendarDay[]>('/earnings-calendar', { query })
    dayModalRows.value = days[0]?.earnings ?? []
  } finally {
    dayModalLoading.value = false
  }
}

type Outcome = 'beat' | 'miss' | 'upcoming'

function outcomeOf(row: EarningsCalendar): Outcome {
  if (row.epsActual == null || row.epsEstimated == null) return 'upcoming'
  if (row.epsActual > row.epsEstimated) return 'beat'
  if (row.epsActual < row.epsEstimated) return 'miss'
  return 'upcoming'
}

function toEvents(days: EarningsCalendarDay[]): EventInput[] {
  return days.flatMap(day => {
    const events: EventInput[] = day.earnings.map((row, index) => ({
      id: `${row.ticker}-${row.date}`,
      title: row.ticker,
      start: row.date,
      allDay: true,
      classNames: [`fc-event-${outcomeOf(row)}`],
      extendedProps: { row, sortIndex: index },
    }))
    const overflow = day.totalCount - day.earnings.length
    if (overflow > 0) {
      events.push({
        id: `more-${day.date}`,
        title: `+${overflow}`,
        start: day.date,
        allDay: true,
        classNames: ['fc-event-more'],
        extendedProps: {
          moreCount: overflow,
          moreDate: day.date,
          sortIndex: Number.MAX_SAFE_INTEGER,
        },
      })
    }
    return events
  })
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
    right: 'dayGridMonth,listMonth',
  },
  titleFormat: { year: 'numeric', month: isMobile.value ? 'short' : 'long' },
  buttonText: {
    today: t('calendar.today'),
    month: t('calendar.month'),
    list: t('calendar.list'),
  },
  dayMaxEvents: false,
  eventOrder: (a: unknown, b: unknown) => {
    const ai = (a as { extendedProps?: { sortIndex?: number } }).extendedProps?.sortIndex ?? 0
    const bi = (b as { extendedProps?: { sortIndex?: number } }).extendedProps?.sortIndex ?? 0
    return ai - bi
  },
  noEventsText: t('calendar.noEarnings'),
  weekends: true,
  fixedWeekCount: false,
  events: async (info, successCallback, failureCallback) => {
    try {
      const from = DateTime.fromJSDate(info.start).toISODate() as string
      const to = DateTime.fromJSDate(info.end).minus({ days: 1 }).toISODate() as string
      successCallback(toEvents(await fetchEarnings(from, to)))
    } catch (e) {
      failureCallback(e as Error)
    }
  },
  loading: (isLoading: boolean) => { loading.value = isLoading },
  eventClick: arg => {
    arg.jsEvent.preventDefault()
    const props = arg.event.extendedProps
    if (props.moreDate) {
      openDay(props.moreDate as string)
      return
    }
    const row = props.row as EarningsCalendar
    if (isMobile.value) {
      openDay(row.date)
      return
    }
    navigateTo(`/stocks/${row.ticker}`)
  },
}))

useSeoMeta({
  title: () => t('calendar.title'),
  description: () => t('calendar.subtitle'),
})
</script>
