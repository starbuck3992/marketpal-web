<template>
  <div class="p-4 sm:p-6">
    <div class="flex items-center justify-between gap-4">
      <div class="min-w-0 flex-1">
        <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight truncate">
          {{ $t('portfolio.title') }}
        </h1>
      </div>

      <UButton
        v-if="tickers.length > 0"
        icon="i-lucide-plus"
        color="primary"
        size="sm"
        class="cursor-pointer shrink-0"
        @click="openAddStockDialog"
      >
        <span class="hidden sm:inline">{{ $t('portfolio.actions.addStocks') }}</span>
      </UButton>
    </div>
    <p class="text-sm text-muted mt-1">
      {{ $t('portfolio.subtitle') }}
    </p>

    <!-- Read-only for now: holdings power the dashboard; CSV import is planned. -->
    <div class="flex items-start gap-2.5 rounded-lg border border-muted bg-elevated px-4 py-3 mt-3 mb-4 sm:mb-6">
      <UIcon
        name="i-lucide-info"
        class="size-4 text-primary-500 shrink-0 mt-0.5"
      />
      <p class="text-sm text-muted">
        {{ $t('portfolio.notice') }}
      </p>
    </div>

    <TabSkeleton v-if="status === 'pending' && holdings.length === 0" />
    <ErrorState
      v-else-if="status === 'error'"
      :retry="fetchHoldings"
    />
    <EmptyState
      v-else-if="holdings.length === 0"
      :title="$t('portfolio.noStocks.title')"
      :description="$t('portfolio.noStocks.description')"
      icon="i-lucide-briefcase"
    >
      <UButton
        color="primary"
        icon="i-lucide-plus"
        class="cursor-pointer"
        @click="openAddStockDialog"
      >
        {{ $t('portfolio.noStocks.cta') }}
      </UButton>
    </EmptyState>

    <PortfolioTableView
      v-else
      :holdings="holdings"
      :quotes="quotes"
      @remove="handleRemoveSingleTicker"
    />

    <AddStockDialog
      v-model:open="isAddStockDialogOpen"
      :existing-tickers="tickers"
      :submitting="isAddStockSubmitting"
      @submit="handleAddTickers"
    />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { t } = useI18n()
const auth = useAuthStore()

const { holdings, tickers, status, fetchHoldings, addTickers, removeTickers }
  = usePortfolio()

const { quotes } = useStockQuotes(tickers)

const isAddStockDialogOpen = ref(false)
const isAddStockSubmitting = ref(false)

function openAddStockDialog() {
  isAddStockDialogOpen.value = true
}

async function handleAddTickers(tickersToAdd: string[]) {
  isAddStockSubmitting.value = true
  try {
    await addTickers(tickersToAdd)
    isAddStockDialogOpen.value = false
  } finally {
    isAddStockSubmitting.value = false
  }
}

async function handleRemoveSingleTicker(ticker: string) {
  await removeTickers([ticker])
}

onMounted(() => {
  if (auth.isAuthenticated) fetchHoldings()
})

useSeoMeta({
  title: () => t('portfolio.title'),
  description: () => t('portfolio.subtitle'),
})
</script>
