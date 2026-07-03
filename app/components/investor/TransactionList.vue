<template>
  <div class="space-y-4">
    <div
      v-for="group in groups"
      :key="group.label"
      class="space-y-1.5"
    >
      <!-- Quarter header -->
      <div class="flex items-center gap-2 px-1">
        <span class="text-xs font-semibold text-highlighted uppercase tracking-wider">
          {{ group.label }}
        </span>
        <span class="h-px flex-1 bg-default" />
        <span class="text-[10px] text-dimmed tabular-nums">
          {{ $t('investors.transactions.count', { count: group.rows.length }) }}
        </span>
      </div>

      <div class="rounded-xl border border-default overflow-hidden divide-y divide-default">
        <button
          v-for="tx in group.rows"
          :key="keyOf(tx) + tx.putCallShare"
          class="w-full flex items-center gap-3 px-3 sm:px-4 py-2.5 text-left hover:bg-elevated transition-colors cursor-pointer"
          @click="$emit('select', keyOf(tx))"
        >
          <StockLogo
            :symbol="tx.ticker ?? tx.symbol ?? '?'"
            :url="tx.logoUrl"
            class="size-8! text-xs shrink-0"
          />

          <div class="min-w-0 flex-1">
            <div class="flex items-center gap-2">
              <span class="text-sm font-semibold text-highlighted leading-tight whitespace-nowrap">
                {{ tx.ticker ?? tx.symbol }}
              </span>
              <InvestorActivityLabel
                :action="tx.action"
                :is-new="tx.isNew"
                :is-sold-out="tx.isSoldOut"
                :shares="tx.shares"
                :shares-delta="tx.sharesDelta"
              />
              <span
                v-if="isOption(tx)"
                class="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wide bg-elevated text-muted"
              >
                {{ tx.putCallShare }}
              </span>
            </div>
            <span class="text-xs text-muted truncate leading-tight block max-w-40 sm:max-w-72">
              {{ tx.nameOfIssuer }}
            </span>
          </div>

          <!-- Δ shares -->
          <div class="hidden sm:flex flex-col items-end leading-tight w-24 shrink-0">
            <span
              v-if="tx.sharesDelta != null && tx.sharesDelta !== 0"
              class="text-sm font-medium tabular-nums"
              :class="tx.sharesDelta > 0 ? 'text-success-600 dark:text-success-400' : 'text-error-600 dark:text-error-400'"
            >
              {{ tx.sharesDelta > 0 ? '+' : '' }}{{ formatInteger(tx.sharesDelta) }}
            </span>
            <span
              v-else
              class="text-sm text-dimmed"
            >--</span>
            <span class="text-[10px] text-dimmed uppercase tracking-wider">{{ $t('investors.columns.shares') }}</span>
          </div>

          <!-- Δ weight -->
          <div class="flex flex-col items-end leading-tight w-16 shrink-0">
            <InvestorChangePill :value="tx.changeInWeightPct ?? null" />
            <span class="text-[10px] text-dimmed uppercase tracking-wider">{{ $t('investors.activity.weightDelta') }}</span>
          </div>

          <!-- Value -->
          <div class="hidden md:flex flex-col items-end leading-tight w-20 shrink-0">
            <span class="text-sm font-semibold text-highlighted tabular-nums">
              {{ formatCompact(tx.valueUsd, 'USD') }}
            </span>
            <span class="text-[10px] text-dimmed uppercase tracking-wider">{{ $t('investors.columns.value') }}</span>
          </div>

          <UIcon
            name="i-lucide-chevron-right"
            class="size-4 text-dimmed shrink-0"
          />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { InvestorTransaction } from '~/types/api-models'

const props = defineProps<{
  transactions: InvestorTransaction[]
}>()

defineEmits<{
  select: [key: string]
}>()

const { formatCompact, formatInteger } = useFormatters()

const keyOf = (t: InvestorTransaction) => t.ticker ?? t.symbol ?? t.nameOfIssuer
const isOption = (t: InvestorTransaction) =>
  !!t.putCallShare && t.putCallShare.toUpperCase() !== 'SHARE'

// Group consecutive rows by quarter label. The feed arrives newest-first, so
// preserving order keeps quarters contiguous and chronological within a page.
const groups = computed(() => {
  const out: { label: string, rows: InvestorTransaction[] }[] = []
  for (const tx of props.transactions) {
    const last = out[out.length - 1]
    if (last && last.label === tx.label) last.rows.push(tx)
    else out.push({ label: tx.label, rows: [tx] })
  }
  return out
})
</script>
