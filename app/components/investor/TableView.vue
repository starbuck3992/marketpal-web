<template>
  <UTable
    :data="investors"
    :columns="columns"
    :column-pinning="{ left: ['investor'] }"
    @select="(_event, row) => router.push(`/investors/${row.original.slug}`)"
  >
    <!-- Sortable, server-side headers -->
    <template #value-header>
      <InvestorSortHeader
        field="aum"
        :order-by="orderBy"
        :label="$t('investors.columns.value')"
        align="right"
        @sort="$emit('sort', $event)"
      />
    </template>
    <template #positions-header>
      <InvestorSortHeader
        field="positionsCount"
        :order-by="orderBy"
        :label="$t('investors.columns.positions')"
        align="right"
        @sort="$emit('sort', $event)"
      />
    </template>
    <template #perf-header>
      <InvestorSortHeader
        field="perf1y"
        :order-by="orderBy"
        :label="$t('investors.columns.perf1y')"
        align="right"
        @sort="$emit('sort', $event)"
      />
    </template>

    <template #investor-cell="{ row }">
      <NuxtLink
        :to="`/investors/${row.original.slug}`"
        class="flex items-center gap-3 min-w-0 cursor-pointer"
      >
        <InvestorAvatar
          :name="row.original.displayName"
          :slug="row.original.slug"
          :url="row.original.photoUrl"
          class="size-9 text-xs"
        />
        <div class="min-w-0">
          <p class="text-sm font-semibold text-highlighted leading-tight whitespace-nowrap">
            {{ row.original.displayName }}
          </p>
          <p class="text-xs text-muted truncate leading-tight max-w-44 sm:max-w-60">
            {{ row.original.filerName }}
          </p>
        </div>
      </NuxtLink>
    </template>

    <template #value-cell="{ row }">
      <span class="text-sm font-medium text-highlighted tabular-nums">
        {{ formatCompact(row.original.portfolioValueUsd ?? row.original.assetsUnderManagement ?? null, 'USD') }}
      </span>
    </template>

    <template #positions-cell="{ row }">
      <span class="text-sm tabular-nums text-highlighted">
        {{ formatInteger(row.original.positionsCount) }}
      </span>
    </template>

    <template #perf-cell="{ row }">
      <InvestorChangePill :value="row.original.performance1Year" />
    </template>

    <template #qoq-cell="{ row }">
      <InvestorChangePill :value="row.original.changeQoQPct ?? null" />
    </template>
  </UTable>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { InvestorListItem } from '~/types/api-models'

defineProps<{
  investors: InvestorListItem[]
  orderBy: string
}>()

defineEmits<{
  sort: [field: string]
}>()

const router = useRouter()
const { t } = useI18n()
const { formatCompact, formatInteger } = useFormatters()

const rightAlign = { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' }
// Progressively hide secondary columns on narrow screens (importance order).
const rightSm = { th: 'text-right whitespace-nowrap hidden sm:table-cell', td: 'text-right whitespace-nowrap hidden sm:table-cell' }
const rightMd = { th: 'text-right whitespace-nowrap hidden md:table-cell', td: 'text-right whitespace-nowrap hidden md:table-cell' }

const columns = computed<TableColumn<InvestorListItem>[]>(() => [
  { id: 'investor', header: t('investors.columns.investor') },
  { id: 'value', meta: { class: rightAlign } },
  { id: 'positions', meta: { class: rightMd } },
  { id: 'perf', meta: { class: rightSm } },
  {
    id: 'qoq',
    header: t('investors.columns.qoq'),
    meta: { class: rightMd },
  },
])
</script>
