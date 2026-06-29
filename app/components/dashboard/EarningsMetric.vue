<template>
  <div class="min-w-0">
    <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed mb-0.5">
      {{ label }}
    </p>

    <template v-if="reported">
      <div class="flex items-baseline gap-1.5 flex-wrap">
        <span class="text-sm font-semibold text-highlighted tabular-nums">
          {{ format(actual) }}
        </span>
        <span
          v-if="surprisePct != null"
          class="text-xs font-medium tabular-nums"
          :class="surpriseClass"
        >
          {{ formatPct(surprisePct) }}
        </span>
        <span
          v-else
          class="text-xs text-dimmed"
        >—</span>
      </div>
      <p class="text-[11px] text-muted tabular-nums">
        {{ $t('dashboard.earnings.estimateShort', { value: format(estimated) }) }}
      </p>
    </template>

    <template v-else>
      <span class="text-sm font-semibold text-highlighted tabular-nums">
        {{ format(estimated) }}
      </span>
      <p class="text-[11px] text-muted">
        {{ $t('dashboard.earnings.estimateLabel') }}
      </p>
    </template>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  label: string
  reported: boolean
  actual: number | null
  estimated: number | null
  surprisePct: number | null
  // Value formatter (EPS → ratio, revenue → compact).
  format: (value: number | null) => string
}>()

const { formatPct } = useFormatters()

const surpriseClass = computed(() => {
  if (props.surprisePct == null) return 'text-dimmed'
  return props.surprisePct >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
})
</script>
