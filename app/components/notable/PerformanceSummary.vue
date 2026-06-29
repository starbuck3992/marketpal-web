<template>
  <div class="bg-elevated rounded-xl p-5 sm:p-6">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-sm font-medium text-muted">
        {{ $t('notableInvestors.performance.title') }}
      </h3>
      <span class="text-[11px] text-dimmed">
        {{ $t('notableInvestors.performance.annualized') }}
      </span>
    </div>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div
        v-for="item in items"
        :key="item.key"
        class="rounded-lg bg-default p-3"
      >
        <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed">
          {{ item.label }}
        </p>
        <p
          class="text-lg font-bold tabular-nums mt-1"
          :class="performanceClass(item.value)"
        >
          {{ formatPct(item.value) }}
        </p>
        <p class="text-[11px] text-dimmed mt-1">
          {{ $t('notableInvestors.performance.vsSpy') }}
          <span
            class="tabular-nums font-medium"
            :class="performanceClass(item.vsSpy)"
          >
            {{ formatPct(item.vsSpy) }}
          </span>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { InvestorPerformance } from '~/types/api-models'

const props = defineProps<{
  performance: InvestorPerformance
}>()

const { t } = useI18n()
const { formatPct } = useFormatters()

const items = computed(() => [
  {
    key: '1y',
    label: t('notableInvestors.performance.1y'),
    value: props.performance.performance1Year,
    vsSpy: props.performance.perfVsSpy1Year,
  },
  {
    key: '3y',
    label: t('notableInvestors.performance.3y'),
    value: props.performance.performance3Year,
    vsSpy: props.performance.perfVsSpy3Year,
  },
  {
    key: '5y',
    label: t('notableInvestors.performance.5y'),
    value: props.performance.performance5Year,
    vsSpy: props.performance.perfVsSpy5Year,
  },
  {
    key: 'since',
    label: t('notableInvestors.performance.sinceInception'),
    value: props.performance.performanceSinceInception,
    vsSpy: props.performance.perfVsSpySinceInception,
  },
])

function performanceClass(value: number | null) {
  if (value == null) return 'text-dimmed'
  return value >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
}
</script>
