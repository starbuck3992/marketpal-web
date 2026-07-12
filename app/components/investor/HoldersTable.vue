<template>
  <UTable
    :data="rows"
    :columns="columns"
    :column-pinning="{ left: ['holder'] }"
    :ui="{
      th: 'px-2.5 py-2.5 text-xs whitespace-nowrap',
      td: 'px-2.5 py-2.5',
    }"
  >
    <template #holder-cell="{ row }">
      <!-- Curated investors (slug present) link to their profile. -->
      <NuxtLink
        v-if="row.original.slug"
        :to="`/investors/${row.original.slug}`"
        class="group flex items-center gap-3 min-w-0 cursor-pointer"
      >
        <InvestorAvatar
          :name="row.original.name"
          :slug="row.original.slug"
          :url="row.original.photoUrl"
          class="size-8 text-xs"
        />
        <div class="min-w-0">
          <p
            class="text-sm font-semibold text-primary-600 dark:text-primary-400 leading-tight
              truncate max-w-48 sm:max-w-64 group-hover:underline"
          >
            {{ row.original.name }}
          </p>
          <p
            v-if="row.original.subName"
            class="text-xs text-muted truncate leading-tight max-w-48 sm:max-w-64"
          >
            {{ row.original.subName }}
          </p>
          <p
            v-if="row.original.heldSinceQuarter"
            class="text-[11px] text-dimmed leading-tight"
          >
            {{ $t('investors.stockTab.heldSince', { quarter: row.original.heldSinceQuarter }) }}
          </p>
        </div>
      </NuxtLink>
      <div
        v-else
        class="flex items-center gap-3 min-w-0"
      >
        <InvestorAvatar
          :name="row.original.name"
          :slug="row.original.slug"
          :url="row.original.photoUrl"
          class="size-8 text-xs"
        />
        <div class="min-w-0">
          <p class="text-sm text-highlighted leading-tight truncate max-w-48 sm:max-w-64">
            {{ row.original.name }}
          </p>
          <p
            v-if="row.original.subName"
            class="text-xs text-muted truncate leading-tight max-w-48 sm:max-w-64"
          >
            {{ row.original.subName }}
          </p>
        </div>
      </div>
    </template>

    <template #owned-cell="{ row }">
      <span class="text-sm tabular-nums text-highlighted">
        {{ formatPercent(row.original.ownershipPct, 2) }}
      </span>
    </template>

    <template #shares-cell="{ row }">
      <span class="text-sm tabular-nums text-muted">{{ formatInteger(row.original.shares) }}</span>
    </template>

    <template #value-cell="{ row }">
      <span class="text-sm font-medium tabular-nums text-highlighted">
        {{ formatCompact(row.original.valueUsd, 'USD') }}
      </span>
    </template>

    <template #change-cell="{ row }">
      <span
        v-if="row.original.isNew"
        class="text-xs font-medium text-success-600 dark:text-success-400"
      >
        {{ $t('investors.action.new') }}
      </span>
      <span
        v-else-if="row.original.isSoldOut"
        class="text-xs font-medium text-error-600 dark:text-error-400"
      >
        {{ $t('investors.action.soldOut') }}
      </span>
      <template v-else-if="row.original.sharesDelta != null && row.original.sharesDelta !== 0">
        <span
          class="block text-sm tabular-nums"
          :class="row.original.sharesDelta > 0
            ? 'text-success-600 dark:text-success-400'
            : 'text-error-600 dark:text-error-400'"
        >
          {{ row.original.sharesDelta > 0 ? '+' : '' }}{{ formatInteger(row.original.sharesDelta) }}
        </span>
        <InvestorActivityLabel
          v-if="row.original.shares != null"
          :action="row.original.action"
          :shares="row.original.shares"
          :shares-delta="row.original.sharesDelta"
        />
      </template>
      <span
        v-else
        class="text-xs text-dimmed"
      >--</span>
    </template>
  </UTable>
</template>

<script lang="ts">
import type { TableColumn } from '@nuxt/ui'

/**
 * Normalized row for the shared stock-detail holders table. Both the Featured
 * (curated `StockInvestorPosition`) and the All-institutions
 * (`StockAllInvestorPosition`) modes map into this shape AT THE CALL SITE —
 * this is a view model, deliberately not part of `~/types/api-models`.
 * Fields one side doesn't have stay null/undefined and render as "--".
 */
export interface HolderRow {
  /** Links the holder to /investors/{slug} when it's a curated investor. */
  slug: string | null
  name: string
  /** Secondary line under the name (e.g. the SEC filer name). */
  subName?: string | null
  /** Portrait for the avatar; initials fallback when absent. */
  photoUrl?: string | null
  /** "held since Qx YYYY" hint under the name (curated data only). */
  heldSinceQuarter?: string | null
  /** This holder's stake as a % of the company's shares outstanding. */
  ownershipPct: number | null
  shares: number | null
  valueUsd: number | null
  /** QoQ share-count change; sign drives the green/red coloring. */
  sharesDelta: number | null
  isNew: boolean | null
  isSoldOut: boolean | null
  /** BE action string (e.g. "sold-out"), passed through to ActivityLabel. */
  action?: string | null
}
</script>

<script setup lang="ts">
defineProps<{
  rows: HolderRow[]
}>()

const { t } = useI18n()
const { formatCompact, formatInteger, formatPercent } = useFormatters()

const right = { th: 'text-right', td: 'text-right' }
const sm = { th: 'text-right hidden sm:table-cell', td: 'text-right hidden sm:table-cell' }
const md = { th: 'text-right hidden md:table-cell', td: 'text-right hidden md:table-cell' }
const lg = { th: 'text-right hidden lg:table-cell', td: 'text-right hidden lg:table-cell' }

const columns = computed<TableColumn<HolderRow>[]>(() => [
  { id: 'holder', header: t('investors.stockTab.columns.investor') },
  { id: 'owned', header: t('investors.stockTab.columns.owned'), meta: { class: right } },
  { id: 'shares', header: t('investors.columns.shares'), meta: { class: lg } },
  { id: 'value', header: t('investors.columns.value'), meta: { class: sm } },
  { id: 'change', header: t('investors.holding.shareChange'), meta: { class: md } },
])
</script>
