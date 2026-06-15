<template>
  <div class="bg-elevated rounded-xl p-5 sm:p-6">
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
      <div>
        <h3 class="text-sm font-medium text-muted">
          {{ $t('notableInvestors.positions.title') }}
        </h3>
        <p
          v-if="data"
          class="text-xs text-dimmed mt-0.5"
        >
          {{
            $t('notableInvestors.positions.count', {
              count: formatInteger(data.totalPositions),
            })
          }}
        </p>
      </div>

      <USelectMenu
        v-if="quarters && quarters.length > 0"
        v-model="selectedQuarterValue"
        :items="quarterItems"
        value-key="value"
        :search-input="false"
        size="sm"
        class="w-36 shrink-0"
        :ui="{ base: 'cursor-pointer' }"
      />
    </div>

    <!-- Quarters list still loading -->
    <div
      v-if="quarters === null"
      class="flex items-center justify-center py-12"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="size-5 animate-spin text-dimmed"
      />
    </div>

    <!-- Investor exists but has no synced quarters yet -->
    <EmptyState
      v-else-if="quarters.length === 0"
      :title="$t('notableInvestors.positions.noDataTitle')"
      :description="$t('notableInvestors.positions.noDataDescription')"
      icon="i-lucide-clock"
    />

    <template v-else>
      <div
        v-if="(status === 'pending' || status === 'idle') && !data"
        class="flex items-center justify-center py-12"
      >
        <UIcon
          name="i-lucide-loader-2"
          class="size-5 animate-spin text-dimmed"
        />
      </div>

      <ErrorState
        v-else-if="error"
        :retry="refresh"
      />

      <template v-else-if="data && data.positions.length">
        <UTable
          :data="data.positions"
          :columns="columns"
        >
          <template #issuer-cell="{ row }">
            <NuxtLink
              v-if="row.original.symbol"
              :to="`/stocks/${row.original.symbol}`"
              class="flex items-center gap-3 min-w-0 cursor-pointer"
            >
              <StockLogo
                :symbol="row.original.symbol"
                :url="logoFor(row.original.symbol)"
                class="size-9! text-sm shrink-0"
              />
              <div class="min-w-0">
                <p class="text-sm font-semibold text-highlighted leading-tight whitespace-nowrap">
                  {{ row.original.symbol }}
                </p>
                <p class="text-xs text-muted truncate leading-tight max-w-44 sm:max-w-60">
                  {{ row.original.nameOfIssuer }}
                </p>
              </div>
            </NuxtLink>
            <div
              v-else
              class="flex items-center gap-3 min-w-0"
            >
              <StockLogo
                :symbol="row.original.nameOfIssuer"
                :url="null"
                class="size-9! text-sm shrink-0"
              />
              <p class="text-sm text-toned truncate leading-tight max-w-44 sm:max-w-60">
                {{ row.original.nameOfIssuer }}
              </p>
            </div>
          </template>

          <template #valueUsd-cell="{ row }">
            <span
              class="inline-block px-3 py-1.5 rounded-full bg-default text-sm
                font-semibold text-highlighted tabular-nums whitespace-nowrap"
            >
              {{ formatCompact(row.original.valueUsd, 'USD') }}
            </span>
          </template>

          <template #weightPct-cell="{ row }">
            <span class="text-sm text-toned tabular-nums whitespace-nowrap">
              {{ formatPercent(row.original.weightPct, 2) }}
            </span>
          </template>

          <template #shares-cell="{ row }">
            <span class="text-sm text-toned tabular-nums whitespace-nowrap">
              {{ formatInteger(row.original.shares) }}
            </span>
          </template>
        </UTable>

        <div
          v-if="totalPages > 1"
          class="flex items-center justify-between mt-4"
        >
          <span class="text-xs text-muted tabular-nums">
            {{ $t('notableInvestors.positions.pageOf', { page: page + 1, total: totalPages }) }}
          </span>
          <div class="flex items-center gap-2">
            <UButton
              size="xs"
              color="neutral"
              variant="ghost"
              icon="i-lucide-chevron-left"
              :disabled="!hasPrevPage"
              class="cursor-pointer"
              @click="page--"
            >
              {{ $t('notableInvestors.positions.prev') }}
            </UButton>
            <UButton
              size="xs"
              color="neutral"
              variant="ghost"
              trailing-icon="i-lucide-chevron-right"
              :disabled="!hasNextPage"
              class="cursor-pointer"
              @click="page++"
            >
              {{ $t('notableInvestors.positions.next') }}
            </UButton>
          </div>
        </div>
      </template>

      <EmptyState
        v-else
        icon="i-lucide-briefcase"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { Position, Quarter } from '~/types/api-models'

const props = defineProps<{
  slug: string
  // null while the quarters list is still loading; [] when the investor has no
  // synced data; non-empty drives the switcher.
  quarters: Quarter[] | null
}>()

const { t } = useI18n()
const { formatInteger, formatCompact, formatPercent } = useFormatters()
const { ensureLogos, logoFor } = useStockLogos()

const slugRef = toRef(props, 'slug')
const selectedYear = ref<number | null>(null)
const selectedQuarter = ref<number | null>(null)
const page = ref(0)

const { data, status, error, refresh, totalPages, hasNextPage, hasPrevPage }
  = useInvestorPortfolio(slugRef, selectedYear, selectedQuarter, page)

// Resolve real logos for the page's positions (PositionDto carries a symbol but
// no logoUrl), batched via /stocks?tickers= like the watchlist.
watch(
  () => data.value?.positions,
  positions => {
    if (positions?.length) ensureLogos(positions.map(position => position.symbol))
  },
  { immediate: true },
)

// Default to the newest quarter once the list resolves.
watch(
  () => props.quarters,
  quarters => {
    if (quarters && quarters.length > 0 && selectedYear.value == null) {
      selectedYear.value = quarters[0]!.year
      selectedQuarter.value = quarters[0]!.quarter
    }
  },
  { immediate: true },
)

// Drive the portfolio fetch explicitly: fire as soon as a quarter is known
// (immediate covers quarters provided synchronously) and again on every quarter
// switch or page change. The fetcher disables Nuxt's implicit auto-watch, so
// this is the single source of refetch.
watch(
  [selectedYear, selectedQuarter, page],
  () => {
    if (selectedYear.value != null && selectedQuarter.value != null) refresh()
  },
  { immediate: true },
)

const quarterItems = computed(
  () =>
    props.quarters?.map(quarter => ({
      label: `Q${quarter.quarter} ${quarter.year}`,
      value: `${quarter.year}-${quarter.quarter}`,
    })) ?? [],
)

const selectedQuarterValue = computed<string | undefined>({
  get: () =>
    selectedYear.value != null
      ? `${selectedYear.value}-${selectedQuarter.value}`
      : undefined,
  set: value => {
    if (!value) return
    const [year, quarter] = value.split('-').map(Number)
    selectedYear.value = year ?? null
    selectedQuarter.value = quarter ?? null
    page.value = 0
  },
})

const columns: TableColumn<Position>[] = [
  { id: 'issuer', header: t('notableInvestors.positions.holding') },
  {
    id: 'valueUsd',
    header: t('notableInvestors.positions.value'),
    meta: { class: { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' } },
  },
  {
    id: 'weightPct',
    header: t('notableInvestors.positions.weight'),
    meta: { class: { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' } },
  },
  {
    id: 'shares',
    header: t('notableInvestors.positions.shares'),
    meta: { class: { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' } },
  },
]
</script>
