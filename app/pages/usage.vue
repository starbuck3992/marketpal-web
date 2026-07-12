<template>
  <div class="mx-auto w-full max-w-3xl px-4 py-8 sm:py-12">
    <div class="mb-8">
      <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
        {{ $t('usage.title') }}
      </h1>
      <p class="mt-2 text-sm text-muted">
        {{ $t('usage.subtitle') }}
      </p>
    </div>

    <section
      class="rounded-2xl border border-muted bg-elevated p-5 sm:p-6 shadow-sm"
    >
      <div class="flex items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2">
          <UIcon name="i-lucide-coins" class="size-5 text-warning-500" />
          <h2 class="text-lg font-semibold text-highlighted">
            {{ $t('usage.tokens.heading') }}
          </h2>
        </div>
        <UButton
          icon="i-lucide-refresh-cw"
          color="neutral"
          variant="ghost"
          size="sm"
          class="cursor-pointer"
          :loading="tokenBalance.status.value === 'pending'"
          :title="$t('usage.tokens.refresh')"
          @click="tokenBalance.refresh()"
        >
          <span class="hidden sm:inline">{{
            $t('usage.tokens.refresh')
          }}</span>
        </UButton>
      </div>

      <div
        v-if="
          tokenBalance.status.value === 'pending' && !tokenBalance.balance.value
        "
        class="space-y-3"
      >
        <USkeleton class="h-10 w-32" />
        <USkeleton class="h-4 w-48" />
      </div>

      <ErrorState
        v-else-if="tokenBalance.status.value === 'error'"
        :retry="tokenBalance.refresh"
      />

      <div v-else-if="tokenBalance.balance.value" class="space-y-4">
        <div class="flex items-baseline gap-3">
          <span class="text-4xl font-bold text-highlighted tabular-nums">
            {{ formatInteger(tokenBalance.balance.value.balance) }}
          </span>
          <span class="text-base text-muted">
            / {{ formatInteger(tokenBalance.balance.value.monthlyAllocation) }}
            {{ $t('usage.tokens.unit') }}
          </span>
        </div>

        <div class="h-2 w-full rounded-full bg-accented overflow-hidden">
          <div
            class="h-full bg-primary-500 transition-all duration-500"
            :style="{ width: `${usagePercent}%` }"
          />
        </div>

        <dl class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div class="flex flex-col">
            <dt class="text-muted">
              {{ $t('usage.tokens.allocation') }}
            </dt>
            <dd class="text-toned font-medium">
              {{ formatInteger(tokenBalance.balance.value.monthlyAllocation) }}
              {{ $t('usage.tokens.unit') }}
            </dd>
          </div>
          <div class="flex flex-col">
            <dt class="text-muted">
              {{ $t('usage.tokens.resetsAt') }}
            </dt>
            <dd class="text-toned font-medium">
              {{ formatDate(tokenBalance.balance.value.resetsAt) }}
            </dd>
          </div>
        </dl>

        <p class="text-xs text-dimmed">
          {{ $t('usage.tokens.explainer') }}
        </p>
      </div>

      <EmptyState
        v-else
        :title="$t('usage.tokens.empty.title')"
        :description="$t('usage.tokens.empty.description')"
        icon="i-lucide-coins"
      >
        <UButton
          color="primary"
          icon="i-lucide-refresh-cw"
          class="cursor-pointer"
          @click="tokenBalance.refresh()"
        >
          {{ $t('usage.tokens.refresh') }}
        </UButton>
      </EmptyState>
    </section>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { t } = useI18n()
const tokenBalance = useTokenBalance()
const { formatInteger, formatDate } = useFormatters()

const usagePercent = computed(() => {
  const current = tokenBalance.balance.value
  if (!current || current.monthlyAllocation === 0) return 0
  const ratio = (current.balance / current.monthlyAllocation) * 100
  return Math.max(0, Math.min(100, ratio))
})

onMounted(() => {
  if (!tokenBalance.balance.value) tokenBalance.refresh()
})

useSeoMeta({
  title: () => t('usage.title'),
  description: () => t('usage.subtitle'),
})
</script>
