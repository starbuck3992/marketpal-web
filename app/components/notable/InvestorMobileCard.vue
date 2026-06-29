<template>
  <NuxtLink
    :to="`/notable-investors/${investor.slug}`"
    class="block rounded-xl bg-elevated p-4 cursor-pointer hover:bg-accented transition-colors"
  >
    <div class="flex items-center gap-3">
      <NotableInvestorAvatar
        :name="investor.name"
        :avatar-color="investor.avatarColor"
        size="md"
      />
      <div class="min-w-0 flex-1">
        <p class="text-sm font-semibold text-highlighted leading-tight truncate">
          {{ investor.name }}
        </p>
        <p class="text-xs text-muted truncate leading-tight">
          {{ investor.fundName }}
        </p>
      </div>
      <UBadge
        v-if="investor.styleLabel"
        color="neutral"
        variant="subtle"
        size="sm"
        class="shrink-0"
      >
        {{ investor.styleLabel }}
      </UBadge>
    </div>

    <div class="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-muted text-center">
      <div class="min-w-0">
        <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed">
          {{ $t('notableInvestors.columns.capital') }}
        </p>
        <p class="text-sm font-semibold text-highlighted tabular-nums mt-0.5 truncate">
          {{ formatCompact(investor.portfolioSize, 'USD') }}
        </p>
      </div>
      <div class="min-w-0">
        <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed">
          {{ $t('notableInvestors.columns.positions') }}
        </p>
        <p class="text-sm font-semibold text-highlighted tabular-nums mt-0.5">
          {{ formatInteger(investor.positionsCount) }}
        </p>
      </div>
      <div class="min-w-0">
        <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed">
          {{ $t('notableInvestors.columns.performance1Y') }}
        </p>
        <p
          class="text-sm font-semibold tabular-nums mt-0.5"
          :class="performanceClass"
        >
          {{ formatPct(investor.performance1Year) }}
        </p>
      </div>
    </div>
  </NuxtLink>
</template>

<script setup lang="ts">
import type { NotableInvestorListItem } from '~/types/api-models'

const props = defineProps<{
  investor: NotableInvestorListItem
}>()

const { formatCompact, formatInteger, formatPct } = useFormatters()

const performanceClass = computed(() => {
  const value = props.investor.performance1Year
  if (value == null) return 'text-dimmed'
  return value >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
})
</script>
