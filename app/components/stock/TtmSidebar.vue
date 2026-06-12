<template>
  <div>
    <!-- Own title below lg — the sticky sidebar header in the page covers lg+. -->
    <div class="flex items-center gap-2 mb-3 lg:hidden">
      <UIcon
        name="i-lucide-gauge"
        class="size-4 text-muted"
      />
      <h3 class="text-sm font-medium text-muted">
        {{ $t("stockDetail.ttm.title") }}
      </h3>
    </div>

    <div
      v-if="status === 'pending'"
      class="space-y-2.5"
    >
      <div
        v-for="skeletonIndex in TTM_METRIC_CONFIGS.length"
        :key="skeletonIndex"
        class="flex items-center justify-between gap-3"
      >
        <USkeleton class="h-4 w-28" />
        <USkeleton class="h-4 w-12" />
      </div>
    </div>

    <div
      v-else-if="error"
      class="text-sm text-muted py-4"
    >
      <p class="text-error-500">
        {{ $t("error.description") }}
      </p>
      <button
        class="text-xs text-primary-500 hover:text-primary-600 mt-1 cursor-pointer"
        @click="refresh()"
      >
        {{ $t("error.retry") }}
      </button>
    </div>

    <EmptyState
      v-else-if="!hasAnyTtmValue"
      icon="i-lucide-gauge"
    />

    <div
      v-else
      class="space-y-5"
    >
      <div
        v-for="metricGroup in METRIC_GROUPS"
        :key="metricGroup.group"
      >
        <p class="text-[11px] font-medium uppercase tracking-wider text-dimmed mb-2">
          {{ $t(`stockDetail.ttm.groups.${metricGroup.group}`) }}
        </p>
        <div class="space-y-1.5">
          <div
            v-for="metricConfig in metricGroup.configs"
            :key="metricConfig.key"
            class="flex items-center justify-between gap-3"
          >
            <span class="text-sm text-muted">
              {{ $t(`stockDetail.ttm.metrics.${metricConfig.key}`) }}
            </span>
            <span class="text-sm font-medium text-highlighted tabular-nums">
              {{ formatTtmValue(metricConfig, data ?? null) }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { TtmMetrics } from '~/types/api-models'
import type { TtmMetricGroup } from '~/config/ttmMetrics'
import { TTM_METRIC_CONFIGS, TTM_PROPERTIES } from '~/config/ttmMetrics'

const props = defineProps<{
  symbol: string
}>()

const { formatTtmValue } = useTtmFormat()

const GROUP_ORDER: TtmMetricGroup[] = ['valuation', 'margins', 'returns']

const METRIC_GROUPS = GROUP_ORDER.map(group => ({
  group,
  configs: TTM_METRIC_CONFIGS.filter(metricConfig => metricConfig.group === group),
}))

const { data, error, status, refresh } = useLazyAPI<TtmMetrics>(
  () => `/stocks/${props.symbol}/ttm`,
  {
    server: false,
    // Request only the rendered fields — the BE nulls out the rest anyway.
    query: { properties: TTM_PROPERTIES.join(',') },
  },
)

// The stock may exist without TTM rows — every rendered field is null then.
const hasAnyTtmValue = computed(() => {
  if (!data.value) return false
  return TTM_METRIC_CONFIGS.some(
    metricConfig => data.value?.[metricConfig.key] != null,
  )
})
</script>
