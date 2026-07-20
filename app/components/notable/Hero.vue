<template>
  <div class="bg-elevated rounded-xl p-5 sm:p-6">
    <div class="flex items-start gap-4">
      <NotableInvestorAvatar
        :name="detail.name"
        :avatar-color="detail.avatarColor"
        size="lg"
      />
      <div class="min-w-0 flex-1">
        <h1 class="text-xl sm:text-2xl font-bold text-highlighted leading-tight">
          {{ detail.name }}
        </h1>
        <p class="text-sm text-muted mt-0.5">
          {{ detail.fundName }}
        </p>
        <UBadge
          v-if="detail.styleLabel"
          color="neutral"
          variant="subtle"
          size="sm"
          class="mt-2"
        >
          {{ detail.styleLabel }}
        </UBadge>
      </div>
    </div>

    <!-- Headline stats from the performance row -->
    <div
      v-if="detail.performance"
      class="grid grid-cols-3 gap-3 mt-5 pt-5 border-t border-muted"
    >
      <div class="min-w-0">
        <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed">
          {{ $t('notableInvestors.hero.assetsValue') }}
        </p>
        <p class="text-base sm:text-lg font-semibold text-highlighted tabular-nums mt-1 truncate">
          {{ formatCompact(detail.performance.portfolioSize, 'USD') }}
        </p>
      </div>
      <div class="min-w-0">
        <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed">
          {{ $t('notableInvestors.hero.positions') }}
        </p>
        <p class="text-base sm:text-lg font-semibold text-highlighted tabular-nums mt-1">
          {{ formatInteger(detail.performance.positionsCount) }}
        </p>
      </div>
      <div class="min-w-0">
        <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed">
          {{ $t('notableInvestors.hero.lastFiling') }}
        </p>
        <p class="text-base sm:text-lg font-semibold text-highlighted mt-1 truncate">
          {{ lastFilingLabel }}
        </p>
      </div>
    </div>

    <!-- Top 5 positions from the latest snapshot preview -->
    <div
      v-if="topPositions.length"
      class="mt-5 pt-5 border-t border-muted"
    >
      <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed mb-3">
        {{ $t('notableInvestors.hero.topPositions') }}
      </p>
      <div class="flex flex-wrap gap-2">
        <component
          :is="position.symbol ? resolveLink : 'div'"
          v-for="position in topPositions"
          :key="position.nameOfIssuer"
          :to="position.symbol ? `/stocks/${position.symbol}` : undefined"
          class="flex items-center gap-2 rounded-lg bg-default px-2.5 py-1.5"
          :class="
            position.symbol
              ? 'cursor-pointer hover:bg-accented transition-colors'
              : 'cursor-default'
          "
        >
          <StockLogo
            :symbol="position.symbol ?? position.nameOfIssuer"
            :url="null"
            class="size-5! text-[10px]"
          />
          <span class="text-xs font-semibold text-highlighted whitespace-nowrap">
            {{ position.symbol ?? position.nameOfIssuer }}
          </span>
          <span class="text-xs text-muted tabular-nums">
            {{ formatPercent(position.weightPct) }}
          </span>
        </component>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { NotableInvestorDetail } from '~/types/api-models'

const props = defineProps<{
  detail: NotableInvestorDetail
}>()

const { formatCompact, formatInteger, formatPercent, formatDate } = useFormatters()

// Render Top 5 chips as a link only when the position maps to a tradable symbol.
const resolveLink = resolveComponent('NuxtLink')

// Prefer the human display string ("Q1 2026"); fall back to the filing date.
const lastFilingLabel = computed(() => {
  const performance = props.detail.performance
  if (!performance) return '--'
  return performance.lastQuarter ?? formatDate(performance.lastFilingDate)
})

const topPositions = computed(
  () => props.detail.latestSnapshot?.positions.slice(0, 5) ?? [],
)
</script>
