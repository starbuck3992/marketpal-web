<template>
  <TabSkeleton v-if="status === 'idle' || status === 'pending'" />
  <ErrorState
    v-else-if="error"
    :retry="refresh"
  />
  <ClientOnly v-else-if="hasData">
    <div class="space-y-4 pt-4">
      <!-- Controls row -->
      <div class="flex items-center justify-between flex-wrap gap-2">
        <!-- Segment toggle -->
        <div class="flex items-center gap-2">
          <button
            v-for="tab in segTabs"
            :key="'seg-' + tab.value"
            class="text-xs font-medium px-2.5 py-1 rounded-md cursor-pointer"
            :class="
              activeTab === tab.value
                ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400'
                : 'text-muted hover:text-highlighted'
            "
            @click="activeTab = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>
        <!-- View toggle -->
        <div class="flex items-center gap-1 bg-elevated rounded-md p-0.5">
          <button
            v-for="view in viewModes"
            :key="'view-' + view.value"
            class="text-[11px] font-medium px-2 py-1 rounded cursor-pointer flex items-center gap-1"
            :class="
              activeView === view.value ? 'bg-(--ui-bg) text-highlighted shadow-sm' : 'text-muted'
            "
            @click="activeView = view.value"
          >
            <UIcon
              :name="view.icon"
              class="size-3.5"
            />
            {{ view.label }}
          </button>
        </div>
      </div>

      <!-- View: Ranked Horizontal Bars -->
      <div
        v-if="activeView === 'bars'"
        class="space-y-2.5"
      >
        <div
          v-for="(seg, idx) in currentRows"
          :key="'bar-' + seg.name"
        >
          <div class="flex items-center justify-between mb-1">
            <div class="flex items-center gap-2">
              <span
                class="size-2.5 rounded-full shrink-0"
                :style="{ backgroundColor: segmentColors[idx % segmentColors.length] }"
              />
              <span class="text-xs font-medium text-highlighted">{{ seg.name }}</span>
            </div>
            <div class="flex items-center gap-2">
              <span
                class="text-[11px] font-medium tabular-nums"
                :class="
                  seg.yoy >= 0
                    ? 'text-success-600 dark:text-success-400'
                    : 'text-error-600 dark:text-error-400'
                "
              >
                {{ seg.yoy >= 0 ? '+' : '' }}{{ seg.yoy.toFixed(1) }}%
              </span>
              <span class="text-xs tabular-nums text-toned font-medium">{{
                formatCompact(seg.value, currency)
              }}</span>
            </div>
          </div>
          <div class="h-5 bg-elevated rounded overflow-hidden relative">
            <div
              class="h-full rounded transition-all duration-700"
              :style="{
                width: seg.pct + '%',
                backgroundColor: segmentColors[idx % segmentColors.length],
                opacity: 0.7,
              }"
            />
            <span
              class="absolute right-2 top-0 h-full flex items-center text-[11px] font-medium text-muted tabular-nums"
            >
              {{ seg.pct.toFixed(1) }}%
            </span>
          </div>
        </div>
      </div>

      <!-- View: Stacked Bar Trend -->
      <div v-else-if="activeView === 'trend'">
        <div class="flex items-center gap-1 mb-3 justify-end">
          <button
            class="text-[11px] font-medium px-2 py-0.5 rounded cursor-pointer"
            :class="trendMode === 'absolute' ? 'bg-elevated text-highlighted' : 'text-dimmed'"
            @click="trendMode = 'absolute'"
          >
            {{ $t('stockDetail.segmentation.absolute') }}
          </button>
          <button
            class="text-[11px] font-medium px-2 py-0.5 rounded cursor-pointer"
            :class="trendMode === 'pct' ? 'bg-elevated text-highlighted' : 'text-dimmed'"
            @click="trendMode = 'pct'"
          >
            {{ $t('stockDetail.segmentation.pctMix') }}
          </button>
        </div>
        <BarChart
          :data="trendData"
          :categories="currentBarCats"
          :y-axis="currentKeys"
          :height="280"
          :x-formatter="(i: number) => String(trendData[i]?.year ?? '')"
          :x-num-ticks="5"
          :hide-legend="false"
          :hide-y-axis="false"
          :y-formatter="trendMode === 'absolute' ? (v: number) => formatCompact(v) : pctFormatter"
          :radius="4"
          :bar-padding="0.15"
          :duration="600"
        />
      </div>

      <!-- View: Table -->
      <div
        v-else
        class="overflow-x-auto"
      >
        <table class="w-full text-xs">
          <thead>
            <tr class="border-b border-muted">
              <th class="text-left py-2 pr-4 text-muted font-medium">
                {{ $t('stockDetail.segmentation.segment') }}
              </th>
              <th
                v-for="y in currentYears"
                :key="'th-' + y"
                class="text-right py-2 px-2 text-muted font-medium"
              >
                {{ y }}
              </th>
              <th class="text-right py-2 px-2 text-muted font-medium">
                % Total
              </th>
              <th class="text-right py-2 px-2 text-muted font-medium">
                YoY
              </th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="seg in currentRows"
              :key="'tr-' + seg.name"
              class="border-b border-muted/50"
            >
              <td class="py-2 pr-4 text-highlighted font-medium whitespace-nowrap">
                {{ seg.name }}
              </td>
              <td
                v-for="y in currentYears"
                :key="'tc-' + seg.name + y"
                class="text-right py-2 px-2 tabular-nums text-toned"
              >
                {{ formatCompact(seg.byYear[y] ?? 0, currency) }}
              </td>
              <td class="text-right py-2 px-2 tabular-nums text-toned font-medium">
                {{ seg.pct.toFixed(1) }}%
              </td>
              <td
                class="text-right py-2 px-2 tabular-nums font-medium"
                :class="
                  seg.yoy >= 0
                    ? 'text-success-600 dark:text-success-400'
                    : 'text-error-600 dark:text-error-400'
                "
              >
                {{ seg.yoy >= 0 ? '+' : '' }}{{ seg.yoy.toFixed(1) }}%
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </ClientOnly>
  <EmptyState
    v-else
    icon="i-lucide-pie-chart"
  />
</template>

<script setup lang="ts">
import type { FinancialPeriod } from '~/types'
import { toPctStacked } from '~/composables/useSegmentationData'

const props = defineProps<{ symbol: string, stockCurrency: string, period: FinancialPeriod }>()

const { t } = useI18n()
const { formatCompact } = useFormatters()
const { colors } = useChartTheme()
const pctFormatter = (v: number) => formatCompact(v) + '%'

const symbolRef = toRef(props, 'symbol')
const stockCurrency = toRef(props, 'stockCurrency')
const periodRef = toRef(props, 'period')

const {
  status,
  error,
  refresh,
  hasData,
  currency,
  product: productData,
  geo: geoData,
} = useSegmentationData(symbolRef, stockCurrency, periodRef)

// Palette
const segmentColors = [
  colors.primary,
  colors.secondary,
  colors.tertiary,
  colors.negative,
  colors.neutral,
  colors.primaryLight,
  '#A8D8EA',
  '#E0C4A8',
]

// Config
const segTabs = [
  { label: t('stockDetail.segmentation.product'), value: 'product' as const },
  { label: t('stockDetail.segmentation.geographic'), value: 'geo' as const },
]
const viewModes = [
  {
    label: t('stockDetail.segmentation.bars'),
    value: 'bars' as const,
    icon: 'i-lucide-bar-chart-horizontal',
  },
  {
    label: t('stockDetail.segmentation.trend'),
    value: 'trend' as const,
    icon: 'i-lucide-bar-chart-3',
  },
  { label: t('stockDetail.segmentation.table'), value: 'table' as const, icon: 'i-lucide-table' },
]

// State
const activeTab = ref<'product' | 'geo'>('product')
const activeView = ref<'bars' | 'trend' | 'table'>('bars')
const trendMode = ref<'absolute' | 'pct'>('absolute')

// Derived
const current = computed(() => (activeTab.value === 'product' ? productData.value : geoData.value))
const currentKeys = computed(() => current.value.keys)
const currentYears = computed(() => current.value.years)
const currentRows = computed(() => current.value.rows)

const currentBarCats = computed(() =>
  Object.fromEntries(
    currentKeys.value.map((k, i) => [
      k,
      { name: k, color: segmentColors[i % segmentColors.length] },
    ]),
  ),
)

const trendData = computed(() => {
  const src = current.value.stackedData
  return trendMode.value === 'pct' ? toPctStacked(src, currentKeys.value) : src
})
</script>
