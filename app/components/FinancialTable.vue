<template>
  <div class="relative">
    <div
      class="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-base to-transparent z-10 sm:hidden"
    />

    <div class="overflow-x-auto">
      <table class="w-full text-sm">
        <thead>
          <tr class="border-b border-muted">
            <th
              class="sticky left-0 z-5 bg-base text-left py-2 pr-4 text-muted font-medium whitespace-nowrap"
            >
              {{ columns[0]?.header }}
            </th>
            <th class="sticky left-auto z-5 bg-base w-8 hidden sm:table-cell" />
            <th
              v-for="col in columns.slice(1)"
              :key="col.accessorKey"
              class="text-right py-2 px-3 text-muted font-medium whitespace-nowrap"
            >
              {{ col.header }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in data"
            :key="row.metric"
            class="border-b border-muted/50 hover:bg-elevated/50 transition-colors"
          >
            <td
              class="sticky left-0 z-5 bg-base py-2.5 pr-4 text-highlighted font-medium whitespace-nowrap"
            >
              {{ row.metric }}
            </td>
            <td class="sticky left-auto z-5 bg-base py-2.5 w-8 hidden sm:table-cell">
              <UPopover
                v-if="row._chartData?.length"
                mode="hover"
                :open-delay="150"
                :close-delay="200"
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
                        {{ row.metric }}
                      </p>
                      <div class="flex items-center gap-1">
                        <button
                          v-for="r in popoverRanges"
                          :key="r"
                          class="px-1.5 py-0.5 text-xs rounded transition-colors cursor-pointer"
                          :class="
                            getPopoverRange(row.metric) === r
                              ? 'bg-primary-500 text-white'
                              : 'text-dimmed hover:text-muted hover:bg-accented'
                          "
                          @click.stop="setPopoverRange(row.metric, r)"
                        >
                          {{ r }}
                        </button>
                      </div>
                    </div>
                    <BarChart
                      :data="slicedChartData(row._chartData!, row.metric)"
                      :height="180"
                      :categories="inlineCategories(row.metric)"
                      :y-axis="['value']"
                      :x-formatter="
                        (i: number) => slicedChartData(row._chartData!, row.metric)[i]?.year ?? ''
                      "
                      :x-num-ticks="slicedChartData(row._chartData!, row.metric).length"
                      :hide-legend="true"
                      :hide-y-axis="false"
                      :y-formatter="compactFormatter"
                      :duration="300"
                    />
                  </div>
                </template>
              </UPopover>
            </td>
            <td
              v-for="col in columns.slice(1)"
              :key="col.accessorKey"
              class="text-right py-2.5 px-3 text-toned whitespace-nowrap tabular-nums"
            >
              {{ row[col.accessorKey] }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FinancialTableRow, FinancialTableColumn } from '~/types/api-models'

defineProps<{
  data: FinancialTableRow[]
  columns: FinancialTableColumn[]
}>()

const { inlineCategories, sliceByRange, compactFormatter } = useChartTheme()

const popoverRanges = ['3Y', '5Y', 'All']
const popoverRangeMap = ref<Record<string, string>>({})

function getPopoverRange(metric: string) {
  return popoverRangeMap.value[metric] ?? '5Y'
}

function setPopoverRange(metric: string, range: string) {
  popoverRangeMap.value[metric] = range
}

function slicedChartData(data: { year: string, value: number }[], metric: string) {
  return sliceByRange(data, getPopoverRange(metric))
}
</script>
