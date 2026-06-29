<template>
  <div class="p-4 sm:p-6">
    <div class="flex items-center gap-2">
      <UIcon
        name="i-lucide-landmark"
        class="size-5 text-muted"
      />
      <h1 class="text-lg font-bold text-highlighted tracking-tight">
        {{ $t('notableInvestors.title') }}
      </h1>
    </div>
    <p class="text-sm text-muted mt-1 mb-4 sm:mb-6">
      {{ $t('notableInvestors.subtitle') }}
    </p>

    <EmptyState
      v-if="!auth.isAuthenticated"
      :title="$t('notableInvestors.loginRequired.title')"
      :description="$t('notableInvestors.loginRequired.description')"
      icon="i-lucide-lock"
    />

    <TabSkeleton v-else-if="status === 'pending' && list.length === 0" />

    <ErrorState
      v-else-if="status === 'error'"
      :retry="fetchAll"
    />

    <EmptyState
      v-else-if="list.length === 0"
      icon="i-lucide-landmark"
    />

    <div
      v-else
      class="space-y-3"
    >
      <UInput
        v-model="searchQuery"
        icon="i-lucide-search"
        size="sm"
        :placeholder="$t('notableInvestors.searchPlaceholder')"
        class="w-full sm:w-72"
      />

      <p
        v-if="filteredInvestors.length === 0"
        class="text-sm text-muted text-center py-10"
      >
        {{ $t('notableInvestors.noResults') }}
      </p>

      <template v-else>
        <!-- Mobile: card list -->
        <div class="lg:hidden space-y-3">
          <NotableInvestorMobileCard
            v-for="investor in filteredInvestors"
            :key="investor.id"
            :investor="investor"
          />
        </div>

        <!-- Desktop: sortable table -->
        <NotableInvestorTable
          :investors="filteredInvestors"
          class="hidden lg:block"
        />
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { t } = useI18n()
const auth = useAuthStore()

const { list, status, fetchAll } = useNotableInvestors()

const searchQuery = ref('')

// Largest portfolios first — the BE returns no inherent ordering.
const sortedInvestors = computed(() =>
  [...list.value].sort(
    (a, b) => (b.portfolioSize ?? 0) - (a.portfolioSize ?? 0),
  ),
)

const filteredInvestors = computed(() => {
  const normalizedQuery = searchQuery.value.trim().toLowerCase()
  if (normalizedQuery === '') return sortedInvestors.value
  return sortedInvestors.value.filter(
    investor =>
      investor.name.toLowerCase().includes(normalizedQuery)
      || investor.fundName.toLowerCase().includes(normalizedQuery),
  )
})

onMounted(() => {
  if (auth.isAuthenticated && list.value.length === 0) fetchAll()
})

useSeoMeta({
  title: () => t('notableInvestors.title'),
  description: () => t('notableInvestors.subtitle'),
})
</script>
