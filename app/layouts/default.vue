<template>
  <UDashboardGroup>
    <UDashboardSidebar collapsible>
      <template #header>
        <NuxtLink to="/stocks/AAPL" class="flex items-center gap-2">
          <NuxtImg
            src="/images/logo-blue.png"
            alt="MarketPal"
            class="h-8 w-8 shrink-0"
          />
          <span class="text-xl font-bold text-primary-500 truncate">
            MarketPal
          </span>
        </NuxtLink>
      </template>

      <UNavigationMenu :items="navItems" orientation="vertical" />

      <template #footer>
        <div class="flex items-center justify-between w-full">
          <div class="flex items-center gap-2 min-w-0">
            <UAvatar icon="i-lucide-user" size="sm" class="shrink-0" />
            <div class="min-w-0">
              <p class="text-sm font-medium text-toned truncate">
                Demo uživatel
              </p>
              <p class="text-xs text-muted truncate">
                demo@marketpal.app
              </p>
            </div>
          </div>
          <UButton
            color="neutral"
            variant="ghost"
            icon="i-lucide-log-out"
            square
            class="cursor-pointer shrink-0"
            @click="logout"
          />
        </div>
      </template>
    </UDashboardSidebar>

    <UDashboardPanel>
      <template #header>
        <UDashboardNavbar :ui="{ center: 'hidden sm:flex flex-1' }">
          <UDashboardSearchButton
            :label="$t('search.placeholder')"
            class="hidden sm:flex w-full max-w-2xl cursor-pointer"
          />

          <template #right>
            <UButton
              icon="i-lucide-search"
              color="neutral"
              variant="ghost"
              class="sm:hidden cursor-pointer"
              @click="openSearch"
            />
            <UColorModeButton class="cursor-pointer" />
            <UserMenu />
          </template>
        </UDashboardNavbar>
      </template>

      <template #body>
        <slot />
      </template>
    </UDashboardPanel>

    <Search />
  </UDashboardGroup>
</template>

<script setup lang="ts">
const { t } = useI18n()
const { hooks } = useNuxtApp()

const route = useRoute()
const isStocksActive = computed(() => route.path.startsWith('/stocks'))

const navItems = computed(() => [[
  {
    label: t('nav.stocks'),
    icon: 'i-lucide-bar-chart-3',
    active: isStocksActive.value,
    onSelect: openSearch
  }
]])

function openSearch() {
  hooks.callHook('dashboard:search:toggle')
}

function logout() {
  navigateTo('/')
}
</script>
