<template>
  <div class="space-y-4">
    <!-- FMP all-institutions summary strip -->
    <div
      v-if="summary"
      class="grid grid-cols-2 sm:grid-cols-4 gap-2"
    >
      <div class="rounded-lg bg-elevated px-3 py-2">
        <StockStatItem
          :label="$t('investors.allHolders.ownershipPercent')"
          :value="formatPercent(summary.ownershipPercent, 1)"
        />
      </div>
      <div class="rounded-lg bg-elevated px-3 py-2">
        <StockStatItem
          :label="$t('investors.allHolders.holders')"
          :value="formatInteger(summary.investorsHolding)"
        />
      </div>
      <div class="rounded-lg bg-elevated px-3 py-2">
        <StockStatItem
          :label="$t('investors.allHolders.totalInvested')"
          :value="formatCompact(summary.totalInvested, 'USD')"
        />
      </div>
      <div class="rounded-lg bg-elevated px-3 py-2">
        <StockStatItem :label="$t('investors.allHolders.activity')">
          <span class="tabular-nums text-xs">
            <span class="text-success-600 dark:text-success-400">
              +{{ formatInteger((summary.newPositions ?? 0) + (summary.increasedPositions ?? 0)) }}
            </span>
            <span class="text-dimmed"> / </span>
            <span class="text-error-600 dark:text-error-400">
              −{{ formatInteger((summary.reducedPositions ?? 0) + (summary.closedPositions ?? 0)) }}
            </span>
          </span>
        </StockStatItem>
      </div>
    </div>

    <UTable
      :data="items"
      :columns="columns"
      :column-pinning="{ left: ['holder'] }"
      :ui="{
        th: 'px-2.5 py-2.5 text-xs whitespace-nowrap',
        td: 'px-2.5 py-2.5',
      }"
    >
      <template #holder-cell="{ row }">
        <NuxtLink
          v-if="row.original.isTracked && row.original.slug"
          :to="`/investors/${row.original.slug}`"
          class="group flex items-center gap-2 min-w-0 cursor-pointer"
        >
          <div class="min-w-0">
            <p class="text-sm font-semibold text-highlighted leading-tight truncate max-w-48 sm:max-w-64 group-hover:underline">
              {{ row.original.displayName ?? row.original.investorName }}
            </p>
            <p class="text-[11px] text-primary-500 dark:text-primary-400 leading-tight">
              {{ $t('investors.allHolders.tracked') }}
            </p>
          </div>
        </NuxtLink>
        <p
          v-else
          class="text-sm text-highlighted leading-tight truncate max-w-48 sm:max-w-64"
        >
          {{ row.original.investorName }}
        </p>
      </template>

      <template #owned-cell="{ row }">
        <span class="text-sm tabular-nums text-highlighted">
          {{ formatPercent(row.original.ownershipPct, 2) }}
        </span>
      </template>

      <template #value-cell="{ row }">
        <span class="text-sm tabular-nums text-highlighted">
          {{ formatCompact(row.original.valueUsd, 'USD') }}
        </span>
      </template>

      <template #shares-cell="{ row }">
        <span class="text-xs tabular-nums text-muted">{{ formatInteger(row.original.shares) }}</span>
      </template>

      <template #sharesDelta-cell="{ row }">
        <span
          v-if="row.original.sharesDelta != null && row.original.sharesDelta !== 0"
          class="text-xs tabular-nums"
          :class="row.original.sharesDelta > 0
            ? 'text-success-600 dark:text-success-400'
            : 'text-error-600 dark:text-error-400'"
        >
          {{ row.original.sharesDelta > 0 ? '+' : '' }}{{ formatInteger(row.original.sharesDelta) }}
        </span>
        <span
          v-else
          class="text-xs text-dimmed"
        >--</span>
      </template>

      <template #activity-cell="{ row }">
        <InvestorActivityLabel
          :is-new="row.original.isNew"
          :is-sold-out="row.original.isSoldOut"
          :shares="row.original.shares"
          :shares-delta="row.original.sharesDelta"
        />
      </template>
    </UTable>
  </div>
</template>

<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { StockAllInvestorPosition, StockPositionsSummary } from '~/types/api-models'

defineProps<{
  items: StockAllInvestorPosition[]
  summary: StockPositionsSummary | null
}>()

const { t } = useI18n()
const { formatCompact, formatInteger, formatPercent } = useFormatters()

const right = { th: 'text-right', td: 'text-right' }
const sm = { th: 'text-right hidden sm:table-cell', td: 'text-right hidden sm:table-cell' }
const md = { th: 'text-right hidden md:table-cell', td: 'text-right hidden md:table-cell' }
const lg = { th: 'text-right hidden lg:table-cell', td: 'text-right hidden lg:table-cell' }

const columns = computed<TableColumn<StockAllInvestorPosition>[]>(() => [
  { id: 'holder', header: t('investors.stockTab.columns.investor') },
  { id: 'owned', header: t('investors.stockTab.columns.owned'), meta: { class: right } },
  { id: 'value', header: t('investors.columns.value'), meta: { class: sm } },
  { id: 'activity', header: t('investors.columns.activity'), meta: { class: md } },
  { id: 'shares', header: t('investors.columns.shares'), meta: { class: lg } },
  { id: 'sharesDelta', header: t('investors.holding.shareChange'), meta: { class: lg } },
])
</script>
