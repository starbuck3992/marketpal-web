<template>
  <TabSkeleton
    v-if="!hasLoaded && (status === 'idle' || status === 'pending')"
  />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <div
    v-else
    class="space-y-4 pt-4 overflow-hidden"
  >
    <!-- Top controls: data filters + view toggle -->
    <div
      class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
    >
      <ScrollPills>
        <!-- Form type -->
        <div
          class="flex items-center gap-1 bg-elevated rounded-md p-0.5 shrink-0"
        >
          <button
            v-for="ft in FORM_TYPES"
            :key="ft"
            class="text-[11px] font-medium px-2 py-1 rounded cursor-pointer whitespace-nowrap shrink-0"
            :class="
              activeFormTypes.has(ft)
                ? 'bg-elevated text-highlighted shadow-sm'
                : 'text-muted'
            "
            @click="toggleFormType(ft)"
          >
            Form {{ ft }}
          </button>
        </div>

        <!-- Range -->
        <ViewToggle
          v-model="insiderRange"
          :items="INSIDER_RANGE_ITEMS"
        />
      </ScrollPills>
    </div>

    <!-- Summary cards -->
    <div
      v-if="filtered.length"
      class="grid grid-cols-2 sm:grid-cols-4 gap-3"
    >
      <div class="bg-elevated rounded-xl px-4 py-3">
        <div class="flex items-center gap-2 mb-1">
          <div
            class="flex items-center justify-center size-6 rounded-md bg-success-100 dark:bg-success-800/30"
          >
            <UIcon
              name="i-lucide-arrow-up-right"
              class="size-3.5 text-success-600 dark:text-success-400"
            />
          </div>
          <p class="text-[11px] text-dimmed uppercase tracking-wider">
            {{ $t("stockDetail.insiders.summary.buys") }}
          </p>
        </div>
        <p
          class="text-lg font-bold text-success-600 dark:text-success-400 tabular-nums"
        >
          {{ formatCompact(summary.totalBuyValue, props.currency) }}
        </p>
        <p class="text-[11px] text-muted">
          {{ summary.buyCount }} {{ $t("stockDetail.insiders.summary.trades") }}
        </p>
      </div>
      <div class="bg-elevated rounded-xl px-4 py-3">
        <div class="flex items-center gap-2 mb-1">
          <div
            class="flex items-center justify-center size-6 rounded-md bg-error-100 dark:bg-error-800/30"
          >
            <UIcon
              name="i-lucide-arrow-down-right"
              class="size-3.5 text-error-600 dark:text-error-400"
            />
          </div>
          <p class="text-[11px] text-dimmed uppercase tracking-wider">
            {{ $t("stockDetail.insiders.summary.sells") }}
          </p>
        </div>
        <p
          class="text-lg font-bold text-error-600 dark:text-error-400 tabular-nums"
        >
          {{ formatCompact(summary.totalSellValue, props.currency) }}
        </p>
        <p class="text-[11px] text-muted">
          {{ summary.sellCount }}
          {{ $t("stockDetail.insiders.summary.trades") }}
        </p>
      </div>
      <div class="bg-elevated rounded-xl px-4 py-3">
        <div class="flex items-center gap-2 mb-1">
          <div
            class="flex items-center justify-center size-6 rounded-md bg-accented"
          >
            <UIcon
              name="i-lucide-scale"
              class="size-3.5 text-muted"
            />
          </div>
          <p class="text-[11px] text-dimmed uppercase tracking-wider">
            {{ $t("stockDetail.insiders.summary.net") }}
          </p>
        </div>
        <p
          class="text-lg font-bold tabular-nums"
          :class="
            summary.netValue >= 0
              ? 'text-success-600 dark:text-success-400'
              : 'text-error-600 dark:text-error-400'
          "
        >
          {{ summary.netValue >= 0 ? "+" : ""
          }}{{ formatCompact(summary.netValue, props.currency) }}
        </p>
        <p class="text-[11px] text-muted">
          {{ $t("stockDetail.insiders.summary.buyMinusSell") }}
        </p>
      </div>
      <div class="bg-elevated rounded-xl px-4 py-3">
        <div class="flex items-center gap-2 mb-1">
          <div
            class="flex items-center justify-center size-6 rounded-md bg-accented"
          >
            <UIcon
              name="i-lucide-users"
              class="size-3.5 text-muted"
            />
          </div>
          <p class="text-[11px] text-dimmed uppercase tracking-wider">
            {{ $t("stockDetail.insiders.summary.insiders") }}
          </p>
        </div>
        <p class="text-lg font-bold text-highlighted tabular-nums">
          {{ summary.uniqueInsiders }}
        </p>
        <p class="text-[11px] text-muted">
          {{ summary.totalTrades }}
          {{ $t("stockDetail.insiders.summary.totalTrades") }}
        </p>
      </div>
    </div>

    <!-- Top insiders -->
    <div v-if="topInsiders.length">
      <p class="text-[11px] text-dimmed uppercase tracking-wider mb-2">
        {{ $t("stockDetail.insiders.topInsiders.title") }}
      </p>
      <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-1 -mx-1 px-1">
        <div
          v-for="(insider, idx) in topInsiders"
          :key="insider.cik"
          class="bg-elevated rounded-xl px-4 py-3 min-w-[200px] sm:min-w-0 sm:flex-1 shrink-0"
        >
          <div class="flex items-center gap-2.5 mb-2">
            <div
              class="flex items-center justify-center size-8 rounded-full bg-accented shrink-0"
            >
              <span class="text-xs font-bold text-muted">{{ idx + 1 }}</span>
            </div>
            <div class="min-w-0">
              <p
                class="text-sm font-medium text-highlighted truncate leading-tight"
              >
                {{ insider.name }}
              </p>
              <p class="text-[11px] text-dimmed truncate leading-tight">
                {{ insider.title }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <span
              v-if="insider.buyPct > 0"
              class="inline-flex items-center gap-1 text-[11px] font-medium text-success-600 dark:text-success-400 tabular-nums bg-success-50 dark:bg-success-900/20 rounded-md px-1.5 py-0.5"
            >
              <UIcon
                name="i-lucide-arrow-up"
                class="size-3"
              />
              {{ formatPercent(insider.buyPct) }}
            </span>
            <span
              v-if="insider.sellPct > 0"
              class="inline-flex items-center gap-1 text-[11px] font-medium text-error-600 dark:text-error-400 tabular-nums bg-error-50 dark:bg-error-900/20 rounded-md px-1.5 py-0.5"
            >
              <UIcon
                name="i-lucide-arrow-down"
                class="size-3"
              />
              {{ formatPercent(insider.sellPct) }}
            </span>
            <span class="text-[11px] text-dimmed tabular-nums">
              {{
                $t("stockDetail.insiders.topInsiders.trades", {
                  n: insider.tradeCount,
                })
              }}
            </span>
          </div>
        </div>
      </div>
    </div>

    <!-- Notable trades -->
    <div v-if="notableTrades.length">
      <p class="text-[11px] text-dimmed uppercase tracking-wider mb-2">
        {{ $t("stockDetail.insiders.notable.title") }}
      </p>
      <div
        class="bg-elevated rounded-xl max-h-[320px] overflow-y-auto divide-y divide-muted"
      >
        <div
          v-for="{ trade, rank } in notableTrades"
          :key="`${trade.reportingCik}-${trade.transactionDate}-${rank}`"
          class="flex items-center gap-3 px-4 py-3"
        >
          <div
            class="flex items-center justify-center size-7 rounded-full shrink-0"
            :style="{
              backgroundColor:
                CATEGORY_COLORS[trade.transactionCategory as InsiderCategory]
                + '20',
            }"
          >
            <UIcon
              :name="
                trade.transactionCategory === 'OpenMarketBuy'
                  ? 'i-lucide-arrow-up'
                  : 'i-lucide-arrow-down'
              "
              class="size-3.5"
              :style="{
                color:
                  CATEGORY_COLORS[trade.transactionCategory as InsiderCategory],
              }"
            />
          </div>
          <div class="flex-1 min-w-0">
            <p class="text-xs font-medium text-highlighted truncate">
              {{ trade.reportingName }}
            </p>
            <p class="text-[11px] text-dimmed truncate">
              {{
                $t(`stockDetail.insiders.cat.${trade.transactionCategory}`)
              }}
              · {{ formatDate(trade.transactionDate) }}
            </p>
          </div>
          <span
            v-if="trade.percentageOfHoldings != null"
            class="text-[11px] font-medium tabular-nums shrink-0"
            :class="
              trade.transactionCategory === 'OpenMarketBuy'
                ? 'text-success-600 dark:text-success-400'
                : 'text-error-600 dark:text-error-400'
            "
          >
            {{ formatPercent(trade.percentageOfHoldings) }}
          </span>
          <span
            class="text-sm font-semibold tabular-nums text-highlighted shrink-0"
          >
            {{ formatCompact(trade.transactionValue, props.currency) }}
          </span>
        </div>
      </div>
    </div>

    <!-- Section heading + category filter + view toggle -->
    <div class="border-t border-muted pt-4">
      <div
        class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
      >
        <div class="flex items-center gap-1 overflow-x-auto scrollbar-hide min-w-0">
          <button
            v-for="cat in CATEGORIES"
            :key="cat"
            class="text-[11px] font-medium px-2 py-1 rounded-md cursor-pointer whitespace-nowrap flex items-center gap-1 transition-colors"
            :class="
              activeCategories.has(cat)
                ? 'bg-elevated text-highlighted shadow-sm'
                : 'text-dimmed'
            "
            @click="toggleCategory(cat)"
          >
            <span
              class="inline-block size-2 rounded-full"
              :style="{ backgroundColor: CATEGORY_COLORS[cat] }"
            />
            {{ $t(`stockDetail.insiders.cat.${cat}`) }}
          </button>
        </div>
        <ViewToggle
          v-model="viewMode"
          class="self-end sm:self-auto shrink-0"
        />
      </div>
    </div>

    <div
      v-if="status === 'pending'"
      class="flex items-center justify-center py-16"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="size-5 animate-spin text-dimmed"
      />
    </div>
    <template v-else-if="filtered.length">
      <template v-if="viewMode === 'chart'">
        <ChartCard :title="t('stockDetail.insiders.chartTitle')">
          <div
            v-if="priceStatus === 'pending' || priceStatus === 'idle'"
            class="h-[360px]"
          >
            <USkeleton class="w-full h-full rounded" />
          </div>
          <DeferredChart
            v-else
            :option="chartOption"
            height="360px"
          />
        </ChartCard>
      </template>

      <template v-else>
        <div class="overflow-x-auto overflow-y-auto max-h-[70vh]">
          <UTable
            v-model:sorting="sorting"
            :data="categoryFilteredForTable"
            :columns="columns"
            :column-pinning="{ left: ['date'] }"
            class="w-full"
          >
            <template #date-cell="{ row }">
              <span class="text-muted whitespace-nowrap">
                {{ formatDate(row.original.transactionDate) }}
              </span>
            </template>

            <template #insider-cell="{ row }">
              <div>
                <p class="text-highlighted font-medium">
                  {{ row.original.reportingName }}
                </p>
                <p class="text-[11px] text-dimmed">
                  {{ row.original.typeOfOwner }}
                </p>
              </div>
            </template>

            <template #category-cell="{ row }">
              <span
                class="inline-flex items-center gap-1 text-xs font-medium"
                :style="{
                  color:
                    CATEGORY_COLORS[
                      row.original.transactionCategory as InsiderCategory
                    ],
                }"
              >
                <span
                  class="inline-block size-2 rounded-full"
                  :style="{
                    backgroundColor:
                      CATEGORY_COLORS[
                        row.original.transactionCategory as InsiderCategory
                      ],
                  }"
                />
                {{
                  $t(
                    `stockDetail.insiders.cat.${row.original.transactionCategory}`,
                  )
                }}
              </span>
            </template>

            <template #shares-cell="{ row }">
              <span class="tabular-nums text-toned">
                {{ formatInteger(row.original.securitiesTransacted) }}
              </span>
            </template>

            <template #pctHoldings-cell="{ row }">
              <span
                v-if="row.original.percentageOfHoldings != null"
                class="tabular-nums text-xs text-toned"
              >
                {{ formatPercent(row.original.percentageOfHoldings) }}
              </span>
              <span
                v-else
                class="text-dimmed"
              >--</span>
            </template>

            <template #price-cell="{ row }">
              <span class="tabular-nums text-toned">
                {{ formatPrice(row.original.price, props.currency) }}
              </span>
            </template>

            <template #marketPrice-cell="{ row }">
              <span class="tabular-nums text-toned">
                {{
                  closePriceCache.get(row.index) != null
                    ? formatPrice(
                      closePriceCache.get(row.index)!,
                      props.currency,
                    )
                    : "--"
                }}
              </span>
            </template>

            <template #value-cell="{ row }">
              <span class="tabular-nums text-toned">
                {{
                  formatCompact(row.original.transactionValue, props.currency)
                }}
              </span>
            </template>

            <template #filing-cell="{ row }">
              <a
                :href="row.original.url"
                target="_blank"
                class="text-primary-500 hover:text-primary-600 dark:text-primary-400 dark:hover:text-primary-300"
              >
                <UIcon
                  name="i-lucide-external-link"
                  class="size-3.5"
                />
              </a>
            </template>
          </UTable>
        </div>
      </template>
    </template>
    <EmptyState
      v-else
      icon="i-lucide-user-search"
    />
  </div>
</template>

<script setup lang="ts">
import { h } from 'vue'
import type { InsiderTrade } from '~/types/api-models'
import type { SortingState, Column } from '@tanstack/vue-table'
import SortableHeader from '~/components/SortableHeader.vue'
import {
  INSIDER_RANGE_ITEMS,
  FORM_TYPES,
  CATEGORIES,
  CATEGORY_COLORS,
  type InsiderCategory,
  type FormTypeBase,
} from '~/composables/useInsiderData'

const props = defineProps<{ symbol: string, currency: string }>()

const { t } = useI18n()
const symbolRef = toRef(props, 'symbol')
const currencyRef = toRef(props, 'currency')

const insiderRange = ref('3M')

const {
  filtered,
  filteredForChart,
  error,
  status,
  refresh,
  hasLoaded,
  priceStatus,
  resolveClose,
  toDateKey,
  priceData,
  closePriceCache,
  summary,
  topInsiders,
  notableTrades,
  activeFormTypes,
  activeCategories,
  formatPrice,
  formatCompact,
  formatInteger,
  formatDate,
  formatPercent,
} = useInsiderData(symbolRef, currencyRef, insiderRange)

const { chartOption } = useInsiderChart({
  filtered: filteredForChart,
  priceData,
  toDateKey,
  resolveClose,
  currency: currencyRef,
})

const viewMode = ref<'chart' | 'table'>('chart')
const sorting = ref<SortingState>([{ id: 'date', desc: true }])

// Category filter applies to both chart and table
const categoryFilteredForTable = computed(() =>
  filtered.value.filter(tr =>
    activeCategories.value.has(tr.transactionCategory as InsiderCategory),
  ),
)

function toggleFormType(ft: FormTypeBase) {
  const set = new Set(activeFormTypes.value)
  if (set.has(ft)) set.delete(ft)
  else set.add(ft)
  if (set.size > 0) activeFormTypes.value = set
}

function toggleCategory(cat: InsiderCategory) {
  const set = new Set(activeCategories.value)
  if (set.has(cat)) set.delete(cat)
  else set.add(cat)
  if (set.size > 0) activeCategories.value = set
}

function sortableHeader(label: string, align: 'left' | 'right' = 'left') {
  return ({ column }: { column: Column<InsiderTrade, unknown> }) =>
    h(SortableHeader, { column, label, align })
}

const columns = [
  {
    accessorKey: 'transactionDate',
    header: sortableHeader(t('stockDetail.insiders.date')),
    id: 'date',
    enableSorting: true,
    sortingFn: 'datetime' as const,
  },
  {
    accessorKey: 'reportingName',
    header: t('stockDetail.insiders.insider'),
    id: 'insider',
    enableSorting: false,
  },
  {
    accessorKey: 'transactionCategory',
    header: sortableHeader(t('stockDetail.insiders.category')),
    id: 'category',
    enableSorting: true,
  },
  {
    accessorKey: 'securitiesTransacted',
    header: sortableHeader(t('stockDetail.insiders.shares'), 'right'),
    id: 'shares',
    enableSorting: true,
    sortDescFirst: true,
    meta: { class: { td: 'text-right', th: 'text-right' } },
  },
  {
    id: 'pctHoldings',
    header: sortableHeader(t('stockDetail.insiders.pctHoldings'), 'right'),
    accessorFn: (row: InsiderTrade) => row.percentageOfHoldings,
    enableSorting: true,
    sortDescFirst: true,
    meta: {
      class: {
        td: 'text-right hidden sm:table-cell',
        th: 'text-right hidden sm:table-cell',
      },
    },
  },
  {
    accessorKey: 'price',
    header: sortableHeader(t('stockDetail.insiders.price'), 'right'),
    id: 'price',
    enableSorting: true,
    sortDescFirst: true,
    meta: { class: { td: 'text-right', th: 'text-right' } },
  },
  {
    id: 'marketPrice',
    header: sortableHeader(t('stockDetail.insiders.marketPrice'), 'right'),
    accessorFn: (row: InsiderTrade) => resolveClose(row.transactionDate),
    enableSorting: true,
    sortDescFirst: true,
    meta: {
      class: {
        td: 'text-right hidden sm:table-cell',
        th: 'text-right hidden sm:table-cell',
      },
    },
  },
  {
    id: 'value',
    header: sortableHeader(t('stockDetail.insiders.value'), 'right'),
    accessorFn: (row: InsiderTrade) => row.transactionValue,
    enableSorting: true,
    sortDescFirst: true,
    meta: { class: { td: 'text-right', th: 'text-right' } },
  },
  {
    id: 'filing',
    header: '',
    accessorKey: 'url',
    enableSorting: false,
    meta: {
      class: {
        td: 'text-center w-10 hidden sm:table-cell',
        th: 'w-10 hidden sm:table-cell',
      },
    },
  },
]
</script>
