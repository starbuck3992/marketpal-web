<template>
  <UTable
    :data="data"
    :columns="tableColumns"
    :column-pinning="{ left: ['metric'] }"
  >
    <template #metric-cell="{ row }">
      <div class="flex items-center gap-2">
        <span class="text-highlighted font-medium whitespace-nowrap">
          {{ row.original.metric }}
        </span>
        <UPopover
          v-if="row.original._chartData?.length"
          mode="hover"
          :open-delay="150"
          :close-delay="200"
          class="hidden sm:inline-flex"
        >
          <button
            class="flex items-center justify-center size-6 rounded-md hover:bg-accented transition-colors cursor-pointer text-dimmed hover:text-muted"
          >
            <UIcon
              name="i-lucide-bar-chart-3"
              class="size-3.5"
            />
          </button>
          <template #content>
            <div class="p-4 w-96">
              <div class="flex items-center justify-between mb-3">
                <p class="text-sm text-highlighted font-medium">
                  {{ row.original.metric }}
                </p>
                <div class="flex items-center gap-1">
                  <button
                    v-for="r in popoverRanges"
                    :key="r"
                    class="px-1.5 py-0.5 text-xs rounded transition-colors cursor-pointer"
                    :class="
                      getPopoverRange(row.original.metric) === r
                        ? 'bg-primary-500 text-white'
                        : 'text-dimmed hover:text-muted hover:bg-accented'
                    "
                    @click.stop="setPopoverRange(row.original.metric, r)"
                  >
                    {{ r }}
                  </button>
                </div>
              </div>
              <ClientOnly>
                <VChart
                  :option="popoverChartOption(row.original._chartData!, row.original.metric)"
                  autoresize
                  style="height: 180px"
                />
              </ClientOnly>
            </div>
          </template>
        </UPopover>
      </div>
    </template>
  </UTable>
</template>

<script setup lang="ts">
import { h } from 'vue'
import type { TableColumn } from '@nuxt/ui'
import type { FinancialTableRow, FinancialTableColumn } from '~/types'

import { rangeToSliceCount } from '~/composables/useChartRange'

const props = defineProps<{
  data: FinancialTableRow[]
  columns: FinancialTableColumn[]
  period?: import('~/types').FinancialPeriod
}>()

const { colors, axisLabel: axisColor, splitLine: splitColor } = useChartTheme()
const { formatCompact, formatPercent } = useFormatters()

const tableColumns = computed<TableColumn<FinancialTableRow>[]>(() =>
  props.columns.map((col, i) => {
    if (i === 0) {
      return {
        accessorKey: col.accessorKey,
        header: col.header,
        id: col.accessorKey,
      }
    }
    return {
      accessorKey: col.accessorKey,
      header: col.header,
      id: col.accessorKey,
      meta: {
        class: {
          th: 'text-right whitespace-nowrap',
          td: 'text-right tabular-nums text-toned whitespace-nowrap',
        },
      },
      cell: ({ row }: { row: { original: FinancialTableRow } }) => {
        const value = row.original[col.accessorKey] as string | undefined
        const growth = row.original._growths?.[col.accessorKey]
        const inverted = row.original._inverted === true

        let growthText = '+0.0%'
        let growthClass = 'invisible'
        if (growth != null) {
          const sign = growth > 0 ? '+' : ''
          growthText = `${sign}${formatPercent(growth * 100, 1)}`
          const positive = inverted ? growth < 0 : growth > 0
          const negative = inverted ? growth > 0 : growth < 0
          growthClass = positive
            ? 'text-success-600 dark:text-success-400'
            : negative
              ? 'text-error-600 dark:text-error-400'
              : 'text-dimmed'
        }

        return h('div', { class: 'flex flex-col items-end leading-tight' }, [
          h('span', value ?? '--'),
          h('span', { class: `text-[10px] font-normal ${growthClass}` }, growthText),
        ])
      },
    }
  }),
)

const { finance } = useAppConfig()
const popoverRanges = finance.chartRanges
const popoverRangeMap = ref<Record<string, string>>({})

function getPopoverRange(metric: string) {
  return popoverRangeMap.value[metric] ?? finance.defaultChartRange
}

function setPopoverRange(metric: string, range: string) {
  popoverRangeMap.value[metric] = range
}

function slicedChartData(data: { year: string, value: number }[], metric: string) {
  const count = rangeToSliceCount(getPopoverRange(metric), props.period)
  return data.slice(-count)
}

function popoverChartOption(chartData: { year: string, value: number }[], metric: string): ECOption {
  const sliced = slicedChartData(chartData, metric)
  return {
    grid: { left: 50, right: 8, top: 8, bottom: 24 },
    tooltip: {
      trigger: 'axis',
      formatter: (params: unknown) => {
        const items = Array.isArray(params) ? params as Record<string, unknown>[] : [params as Record<string, unknown>]
        const year = (items[0]?.axisValue as string) ?? ''
        const val = (items[0]?.value as number) ?? 0
        return `<div style="font-size:12px"><b>${year}</b><br/>${formatCompact(val)}</div>`
      },
    },
    xAxis: {
      type: 'category',
      data: sliced.map(d => d.year),
      axisLabel: { fontSize: 10, color: axisColor.value },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      axisLabel: { formatter: (v: number) => formatCompact(v), fontSize: 10, color: axisColor.value },
      splitLine: { lineStyle: { color: splitColor.value } },
    },
    series: [
      {
        name: metric,
        type: 'bar',
        data: sliced.map(d => d.value),
        itemStyle: { color: colors.primary, borderRadius: [3, 3, 0, 0] },
      },
    ],
    animation: true,
    animationDuration: 300,
  }
}
</script>
