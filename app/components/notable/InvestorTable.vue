<template>
  <UTable
    :data="investors"
    :columns="columns"
    :column-pinning="{ left: ['name'] }"
  >
    <template #name-cell="{ row }">
      <NuxtLink
        :to="`/notable-investors/${row.original.slug}`"
        class="flex items-center gap-3 min-w-0 cursor-pointer"
      >
        <NotableInvestorAvatar
          :name="row.original.name"
          :avatar-color="row.original.avatarColor"
          size="sm"
        />
        <div class="min-w-0">
          <p class="text-sm font-semibold text-highlighted leading-tight whitespace-nowrap">
            {{ row.original.name }}
          </p>
          <p class="text-xs text-muted truncate leading-tight max-w-44 sm:max-w-60">
            {{ row.original.fundName }}
          </p>
        </div>
      </NuxtLink>
    </template>

    <template #portfolioSize-cell="{ row }">
      <span class="text-sm font-medium text-highlighted tabular-nums whitespace-nowrap">
        {{ formatCompact(row.original.portfolioSize, 'USD') }}
      </span>
    </template>

    <template #positionsCount-cell="{ row }">
      <span class="text-sm text-toned tabular-nums">
        {{ formatInteger(row.original.positionsCount) }}
      </span>
    </template>

    <template #performance1Year-cell="{ row }">
      <span
        class="text-sm font-medium tabular-nums whitespace-nowrap"
        :class="performanceClass(row.original.performance1Year)"
      >
        {{ formatPct(row.original.performance1Year) }}
      </span>
    </template>

    <template #lastQuarter-cell="{ row }">
      <span class="text-sm text-toned whitespace-nowrap">
        {{ row.original.lastQuarter ?? '--' }}
      </span>
    </template>

    <template #style-cell="{ row }">
      <UBadge
        v-if="row.original.styleLabel"
        color="neutral"
        variant="subtle"
        size="sm"
      >
        {{ row.original.styleLabel }}
      </UBadge>
      <span
        v-else
        class="text-dimmed"
      >--</span>
    </template>
  </UTable>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { NotableInvestorListItem } from '~/types/api-models'

defineProps<{
  investors: NotableInvestorListItem[]
}>()

const { t } = useI18n()
const { formatCompact, formatInteger, formatPct } = useFormatters()

const RIGHT_ALIGNED_META = {
  class: { th: 'text-right whitespace-nowrap', td: 'text-right whitespace-nowrap' },
}

const columns: TableColumn<NotableInvestorListItem>[] = [
  { id: 'name', header: t('notableInvestors.columns.name') },
  { id: 'portfolioSize', header: t('notableInvestors.columns.capital'), meta: RIGHT_ALIGNED_META },
  { id: 'positionsCount', header: t('notableInvestors.columns.positions'), meta: RIGHT_ALIGNED_META },
  { id: 'performance1Year', header: t('notableInvestors.columns.performance1Y'), meta: RIGHT_ALIGNED_META },
  { id: 'lastQuarter', header: t('notableInvestors.columns.lastQuarter'), meta: RIGHT_ALIGNED_META },
  { id: 'style', header: t('notableInvestors.columns.style') },
]

function performanceClass(value: number | null) {
  if (value == null) return 'text-dimmed'
  return value >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
}
</script>
