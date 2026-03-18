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
              <BarChart
                :data="slicedChartData(row.original._chartData!, row.original.metric)"
                :height="180"
                :categories="inlineCategories(row.original.metric)"
                :y-axis="['value']"
                :x-formatter="
                  (i: number) =>
                    slicedChartData(row.original._chartData!, row.original.metric)[i]?.year ?? ''
                "
                :x-num-ticks="slicedChartData(row.original._chartData!, row.original.metric).length"
                :hide-legend="true"
                :hide-y-axis="false"
                :y-formatter="(v: number) => formatCompact(v)"
                :duration="300"
              />
            </div>
          </template>
        </UPopover>
      </div>
    </template>
  </UTable>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { FinancialTableRow, FinancialTableColumn } from '~/types'

const props = defineProps<{
  data: FinancialTableRow[]
  columns: FinancialTableColumn[]
}>()

const { colors } = useChartTheme()
const { formatCompact } = useFormatters()

const tableColumns = computed<TableColumn<FinancialTableRow>[]>(() =>
  props.columns.map((col, i) => ({
    accessorKey: col.accessorKey,
    header: col.header,
    id: col.accessorKey,
    ...(i > 0 && {
      meta: {
        class: {
          th: 'text-right whitespace-nowrap',
          td: 'text-right tabular-nums text-toned whitespace-nowrap',
        },
      },
    }),
  })),
)

const inlineCategories = (name: string) => ({
  value: { name, color: colors.primary },
})

const { finance } = useAppConfig()
const popoverRanges = finance.chartRanges.slice(0, 2)
const popoverRangeMap = ref<Record<string, string>>({})

function getPopoverRange(metric: string) {
  return popoverRangeMap.value[metric] ?? finance.defaultChartRange
}

function setPopoverRange(metric: string, range: string) {
  popoverRangeMap.value[metric] = range
}

function slicedChartData(data: { year: string, value: number }[], metric: string) {
  return data.slice(-parseInt(getPopoverRange(metric)))
}
</script>
