<template>
  <div class="pt-4">
    <!-- Endpoint requires auth; stock pages are public, so guard logged-out
         visitors with a prompt instead of letting the 401 interceptor fire. -->
    <EmptyState
      v-if="!auth.isAuthenticated"
      :title="$t('stockDetail.notableInvestors.loginTitle')"
      :description="$t('stockDetail.notableInvestors.loginDescription')"
      icon="i-lucide-lock"
    />

    <div
      v-else-if="status === 'pending'"
      class="flex items-center justify-center py-16"
    >
      <UIcon
        name="i-lucide-loader-2"
        class="size-5 animate-spin text-dimmed"
      />
    </div>

    <ErrorState
      v-else-if="error"
      :retry="refresh"
    />

    <template v-else-if="data && data.investors.length">
      <div class="flex items-center justify-between mb-3">
        <h3 class="text-sm font-medium text-muted">
          {{ $t('stockDetail.notableInvestors.heading') }}
        </h3>
        <span class="text-xs text-dimmed">
          Q{{ data.quarter }} {{ data.year }}
        </span>
      </div>

      <div class="space-y-2">
        <NuxtLink
          v-for="investor in data.investors"
          :key="investor.slug"
          :to="`/notable-investors/${investor.slug}`"
          class="flex items-center gap-3 rounded-xl bg-elevated p-3
            cursor-pointer hover:bg-accented transition-colors"
        >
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
          <div class="text-right shrink-0 leading-tight">
            <p class="text-sm font-semibold text-highlighted tabular-nums whitespace-nowrap">
              {{ formatCompact(investor.valueUsd, 'USD') }}
            </p>
            <p class="text-xs text-muted tabular-nums">
              {{
                $t('stockDetail.notableInvestors.ofPortfolio', {
                  weight: formatPercent(investor.weightPct),
                })
              }}
            </p>
          </div>
        </NuxtLink>
      </div>
    </template>

    <EmptyState
      v-else
      :title="$t('stockDetail.notableInvestors.emptyTitle')"
      :description="$t('stockDetail.notableInvestors.emptyDescription')"
      icon="i-lucide-landmark"
    />
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  symbol: string
}>()

const auth = useAuthStore()
const { formatCompact, formatPercent } = useFormatters()

const symbolRef = toRef(props, 'symbol')
const { data, status, error, refresh } = useStockNotableInvestors(
  symbolRef,
  () => auth.isAuthenticated,
)
</script>
