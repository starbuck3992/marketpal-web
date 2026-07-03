<template>
  <div class="animate-fade-in flex flex-col gap-3">
    <!-- Name row -->
    <div class="flex items-center gap-3">
      <InvestorAvatar
        :name="detail.displayName"
        class="size-12 sm:size-14 text-lg"
      />
      <div class="min-w-0 flex-1">
        <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight leading-tight">
          {{ detail.displayName }}
        </h1>
        <span class="text-sm text-dimmed">{{ detail.filerName }}</span>
      </div>
    </div>

    <!-- Main value: AUM + 1Y performance -->
    <div>
      <p class="text-3xl sm:text-4xl font-bold text-highlighted tracking-tight tabular-nums">
        {{ formatCompact(detail.assetsUnderManagement, 'USD') }}
      </p>
      <div
        v-if="perf1y != null"
        class="flex items-center gap-2 mt-1"
      >
        <span
          class="text-base font-medium tabular-nums"
          :class="perfColor"
        >
          {{ formatPct(perf1y) }}
        </span>
        <span class="text-sm text-dimmed">{{ $t('investors.card.perf1y') }}</span>
      </div>
    </div>

    <!-- Pills -->
    <div class="flex flex-wrap gap-2">
      <div
        v-for="badge in badges"
        :key="badge.icon + badge.label"
        class="flex items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs text-muted"
      >
        <UIcon
          :name="badge.icon"
          class="size-3.5 text-dimmed"
        />
        <span :class="{ 'font-medium text-toned': badge.bold }">{{ badge.label }}</span>
      </div>

      <!-- Related fund managers -->
      <NuxtLink
        v-for="person in detail.otherPersons"
        :key="person.slug"
        :to="`/investors/${person.slug}`"
        class="flex items-center gap-1.5 bg-elevated rounded-xl px-3 py-2 text-xs text-muted hover:text-highlighted transition-colors cursor-pointer"
      >
        <UIcon
          name="i-lucide-user"
          class="size-3.5 text-dimmed"
        />
        {{ person.name }}
      </NuxtLink>
    </div>

    <!-- Bio -->
    <p
      v-if="bio"
      class="text-sm text-muted leading-relaxed max-w-3xl"
    >
      {{ bio }}
    </p>
  </div>
</template>

<script setup lang="ts">
import type { InvestorDetail, InvestorPerformance } from '~/types/api-models'

const props = defineProps<{
  detail: InvestorDetail
  performance?: InvestorPerformance | null
}>()

const { locale, t } = useI18n()
const { formatCompact, formatPct, formatPercent, formatRatio } = useFormatters()

// Prefer the Czech bio when the UI is in Czech and it exists.
const bio = computed(() =>
  locale.value.startsWith('cs')
    ? props.detail.bioCs || props.detail.bio
    : props.detail.bio,
)

const perf1y = computed(() => props.performance?.performance1Year ?? null)
const perfColor = computed(() =>
  perf1y.value == null
    ? 'text-dimmed'
    : perf1y.value >= 0
      ? 'text-success-600 dark:text-success-400'
      : 'text-error-600 dark:text-error-400',
)

// Average holding period comes in quarters; show years when it's a year or more.
const avgHoldingLabel = computed(() => {
  const q = props.performance?.averageHoldingPeriodQuarters
  if (q == null) return null
  return q >= 4
    ? t('investors.detail.yearsShort', { count: formatRatio(q / 4, 1) })
    : t('investors.detail.quartersShort', { count: formatRatio(q, 1) })
})

interface Badge {
  icon: string
  label: string
  bold?: boolean
}

const badges = computed<Badge[]>(() => {
  const d = props.detail
  const p = props.performance
  const items: Badge[] = []

  const style = d.styleLabel || d.style
  if (style) items.push({ icon: 'i-lucide-compass', label: style, bold: true })
  if (d.holdingsCount != null)
    items.push({ icon: 'i-lucide-briefcase', label: t('investors.card.positionsCount', { count: d.holdingsCount }) })
  if (d.optionsCount)
    items.push({ icon: 'i-lucide-file-text', label: t('investors.detail.optionsCount', { count: d.optionsCount }) })
  if (p?.turnover != null)
    items.push({ icon: 'i-lucide-refresh-cw', label: `${formatPercent(p.turnover, 0)} ${t('investors.detail.turnoverShort')}` })
  if (avgHoldingLabel.value)
    items.push({ icon: 'i-lucide-clock', label: `${avgHoldingLabel.value} ${t('investors.detail.avgHoldingShort')}` })
  if (d.latestQuarter)
    items.push({ icon: 'i-lucide-calendar', label: d.latestQuarter.label })

  return items
})
</script>
