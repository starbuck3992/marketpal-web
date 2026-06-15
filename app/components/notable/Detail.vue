<template>
  <div>
    <UButton
      icon="i-lucide-arrow-left"
      color="neutral"
      variant="ghost"
      size="sm"
      class="cursor-pointer mb-4 -ml-2"
      to="/notable-investors"
    >
      {{ $t('notableInvestors.detail.back') }}
    </UButton>

    <div
      v-if="detailStatus === 'pending'"
      class="flex items-center justify-center py-20"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="size-6 animate-spin text-dimmed"
      />
    </div>

    <ErrorState
      v-else-if="detailError"
      :retry="refreshDetail"
    />

    <EmptyState
      v-else-if="!detail"
      :title="$t('notableInvestors.detail.notFoundTitle')"
      :description="$t('notableInvestors.detail.notFoundDescription')"
      icon="i-lucide-user-x"
    />

    <div
      v-else
      class="space-y-6"
    >
      <NotableHero :detail="detail" />

      <NotablePerformanceSummary
        v-if="showPerformance"
        :performance="detail.performance!"
      />

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <NotableBio
          v-if="bioText"
          :text="bioText"
        />
        <NotableSectorAllocation
          v-if="sectors.length"
          :sectors="sectors"
        />
      </div>

      <NotablePositionsTable
        :slug="slug"
        :quarters="quarters ?? null"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  slug: string
}>()

const { t, locale } = useI18n()
const slugRef = toRef(props, 'slug')

const { detail, detailStatus, detailError, refreshDetail, quarters }
  = useNotableInvestor(slugRef)

// Prefer the Czech bio for the cs locale; fall back to the English one.
const bioText = computed(() => {
  const investor = detail.value
  if (!investor) return ''
  const preferred = locale.value.startsWith('cs') ? investor.bioCs : investor.bio
  return preferred ?? investor.bio ?? ''
})

const sectors = computed(() => detail.value?.latestSnapshot?.sectors ?? [])

// Show the performance block only when at least one return is populated —
// the premium FMP performance fields are often null.
const showPerformance = computed(() => {
  const performance = detail.value?.performance
  if (!performance) return false
  return (
    performance.performance1Year != null
    || performance.performance3Year != null
    || performance.performance5Year != null
    || performance.performanceSinceInception != null
  )
})

useSeoMeta({
  title: () =>
    detail.value
      ? `${detail.value.name} — ${detail.value.fundName}`
      : t('notableInvestors.title'),
  description: () =>
    detail.value?.bio ?? t('notableInvestors.subtitle'),
})
</script>
