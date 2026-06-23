<template>
  <div class="p-4 sm:p-6">
    <DashboardSourceSelector />
    <p class="text-sm text-muted mt-1 mb-4">
      {{ $t('dashboard.subtitle') }}
    </p>

    <!-- Sub-navigation across the three section pages. The source selection
         above is shared, so switching tabs keeps the chosen portfolio/watchlist. -->
    <nav class="flex items-center gap-1 border-b border-muted mb-4 sm:mb-6 overflow-x-auto scrollbar-hide">
      <NuxtLink
        v-for="tab in tabs"
        :key="tab.to"
        :to="tab.to"
        class="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium border-b-2 -mb-px whitespace-nowrap transition-colors cursor-pointer"
        :class="isActive(tab)
          ? 'border-primary-500 text-highlighted'
          : 'border-transparent text-muted hover:text-highlighted'"
      >
        <UIcon
          :name="tab.icon"
          class="size-4"
        />
        {{ tab.label }}
      </NuxtLink>
    </nav>

    <NuxtPage />

    <DashboardAiSummarySlideover />
  </div>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'default' })

const { t } = useI18n()
const route = useRoute()
const source = useDashboardSource()
const tokenBalance = useTokenBalance()

const tabs = computed(() => [
  { to: '/dashboard', label: t('dashboard.tabs.overview'), icon: 'i-lucide-layout-dashboard', exact: true },
  { to: '/dashboard/earnings', label: t('dashboard.tabs.earnings'), icon: 'i-lucide-calendar-clock', exact: false },
  { to: '/dashboard/insider', label: t('dashboard.tabs.insider'), icon: 'i-lucide-user-round-search', exact: false },
])

function isActive(tab: { to: string, exact: boolean }) {
  return tab.exact ? route.path === tab.to : route.path.startsWith(tab.to)
}

onMounted(() => {
  source.ensureLoaded()
  // Pre-load the balance so the AI slideover header is accurate immediately.
  if (!tokenBalance.balance.value) tokenBalance.refresh()
})

useSeoMeta({
  title: () => t('dashboard.title'),
  description: () => t('dashboard.subtitle'),
})
</script>
