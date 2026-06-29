<template>
  <section class="rounded-xl border border-muted overflow-hidden">
    <button
      type="button"
      class="w-full flex items-center justify-between gap-2 px-4 py-2.5 bg-elevated cursor-pointer hover:bg-accented transition-colors"
      :class="{ 'border-b border-muted': open }"
      @click="open = !open"
    >
      <span class="text-sm font-semibold text-highlighted">{{ title }}</span>
      <UIcon
        name="i-lucide-chevron-down"
        class="size-5 text-dimmed transition-transform"
        :class="{ 'rotate-180': open }"
      />
    </button>

    <div v-show="open">
      <p
        v-if="!data"
        class="px-4 py-6 text-sm text-muted text-center"
      >
        {{ $t('dashboard.earnings.detail.sectionUnavailable') }}
      </p>

      <div
        v-else
        class="divide-y divide-muted"
      >
        <div
          v-for="row in rows"
          :key="row.key"
          class="flex items-center justify-between gap-3 px-4 py-2"
        >
          <span class="text-sm text-muted">{{ row.label }}</span>
          <div class="flex items-center gap-3 tabular-nums">
            <span class="text-sm font-medium text-highlighted">{{ row.valueText }}</span>
            <span
              v-if="row.yoy != null"
              class="text-[11px] w-16 text-right"
              :class="yoyClass(row.yoy)"
            >
              {{ formatPct(row.yoy) }}
            </span>
            <span
              v-else
              class="text-[11px] w-16 text-right text-dimmed"
            >—</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
// Generic full-report section, collapsible (default collapsed — the 10 key
// metrics + AI sit above it, so the full report is a deeper drill-down). Drives
// its rows off the keys present in `data` (per the report guide §6): every
// numeric field is rendered next to its `{field}YoyGrowth` sibling; metadata +
// the YoY keys themselves are skipped.
const props = defineProps<{
  title: string
  data: Record<string, unknown> | null
}>()

const { formatCompact, formatRatio, formatPct } = useFormatters()

const open = ref(false)

const METADATA_KEYS = new Set(['date', 'period', 'fiscalYear', 'reportedCurrency'])

// Minor words stay lowercase mid-label so humanized keys read like the stock
// detail's English ("Cost of Revenue", not "Cost Of Revenue").
const MINOR_WORDS = new Set(['of', 'and', 'to', 'per', 'the', 'in', 'on', 'for'])

// camelCase → "Camel Case", with minor words lowercased (except leading word).
function humanize(key: string) {
  return key
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .split(' ')
    .map((word, index) => {
      const lower = word.toLowerCase()
      if (index > 0 && MINOR_WORDS.has(lower)) return lower
      return word.charAt(0).toUpperCase() + word.slice(1)
    })
    .join(' ')
}

// Heuristic: large magnitudes are currency amounts (compact), the rest are
// ratios/per-share values.
function formatValue(value: number) {
  return Math.abs(value) >= 1000 ? formatCompact(value) : formatRatio(value)
}

const rows = computed(() => {
  const source = props.data
  if (!source) return []
  const currency = (source.reportedCurrency as string | undefined) ?? undefined
  return Object.keys(source)
    .filter(key => !METADATA_KEYS.has(key) && !key.endsWith('YoyGrowth'))
    .map(key => {
      const raw = source[key]
      const value = typeof raw === 'number' ? raw : null
      const yoyRaw = source[`${key}YoyGrowth`]
      return {
        key,
        label: humanize(key),
        valueText: value == null
          ? '--'
          : (Math.abs(value) >= 1000 ? formatCompact(value, currency) : formatValue(value)),
        yoy: typeof yoyRaw === 'number' ? yoyRaw : null,
      }
    })
})

function yoyClass(yoy: number) {
  return yoy >= 0
    ? 'text-success-600 dark:text-success-400'
    : 'text-error-600 dark:text-error-400'
}
</script>
