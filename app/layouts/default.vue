<template>
  <UDashboardGroup>
    <UDashboardSidebar
      collapsible
      resizable
    >
      <template #header>
        <NuxtLink
          to="/dashboard"
          class="flex items-center gap-2"
        >
          <NuxtImg
            src="/images/logo-black.png"
            alt="MarketPal"
            class="size-8 shrink-0 dark:hidden"
          />
          <NuxtImg
            src="/images/logo-white.png"
            alt="MarketPal"
            class="size-8 shrink-0 hidden dark:block"
          />
          <span
            class="text-lg font-bold text-highlighted tracking-tight truncate"
          >
            MarketPal
          </span>
        </NuxtLink>
      </template>

      <UNavigationMenu
        :items="navItems"
        orientation="vertical"
      />
    </UDashboardSidebar>

    <UDashboardPanel>
      <template #header>
        <UDashboardNavbar :ui="{ center: 'flex flex-1 justify-center' }">
          <UDashboardSearchButton
            :label="$t('search.placeholder')"
            class="w-full max-w-xl cursor-pointer mx-0 md:mx-6"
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

            <ClientOnly>
              <template #fallback>
                <USkeleton class="size-8 rounded-full" />
              </template>

              <SubscriptionBadge
                v-if="authStore.isAuthenticated && authStore.user?.plan"
                :plan="authStore.user.plan"
              />
              <UserMenu v-if="authStore.isAuthenticated" />
              <UButton
                v-else
                :label="$t('user.login')"
                class="cursor-pointer"
                @click="loginDiscord()"
              />
            </ClientOnly>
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
import UserMenu from '~/components/UserMenu.vue'

import { useAuthStore } from '~/stores/auth'

const { t } = useI18n()
const { hooks } = useNuxtApp()
const { discordOAuthUrl } = useAuthConfig()
const authStore = useAuthStore()

const route = useRoute()
const isDashboardActive = computed(
  () => route.path === '/' || route.path.startsWith('/dashboard'),
)
const isPortfolioActive = computed(() => route.path.startsWith('/portfolio'))
const isWatchlistActive = computed(() => route.path.startsWith('/watchlist'))
const isCompareActive = computed(() => route.path.startsWith('/compare'))
const isCalendarActive = computed(() => route.path.startsWith('/calendar'))
const isGlossaryActive = computed(() => route.path.startsWith('/glossary'))
// Institutional Investors nav is commented out below — re-enable together.
// const isNotableInvestorsActive = computed(() =>
//   route.path.startsWith('/notable-investors'),
// )

const navItems = computed(() => [
  [
    {
      label: t('nav.dashboard'),
      icon: 'i-lucide-layout-dashboard',
      to: '/dashboard',
      active: isDashboardActive.value,
    },
    {
      label: t('nav.portfolio'),
      icon: 'i-lucide-briefcase',
      to: '/portfolio',
      active: isPortfolioActive.value,
    },
    {
      label: t('nav.watchlist'),
      icon: 'i-lucide-bookmark',
      to: '/watchlist',
      active: isWatchlistActive.value,
    },
    // Institutional Investors (13F) — temporarily hidden from the menu.
    // {
    //   label: t('nav.notableInvestors'),
    //   icon: 'i-lucide-landmark',
    //   to: '/notable-investors',
    //   active: isNotableInvestorsActive.value,
    // },
    {
      label: t('nav.compare'),
      icon: 'i-lucide-chart-line',
      to: '/compare',
      active: isCompareActive.value,
    },
    {
      label: t('nav.calendar'),
      icon: 'i-lucide-calendar-days',
      to: '/calendar',
      active: isCalendarActive.value,
    },
    {
      label: t('nav.glossary'),
      icon: 'i-lucide-book-marked',
      to: '/glossary',
      active: isGlossaryActive.value,
    },
  ],
])

function openSearch() {
  hooks.callHook('dashboard:search:toggle')
}

const onLoginSuccess = () => {
  authStore.refreshUser()
}

const onLoginError = () => {}

const { openPopup: loginDiscord } = usePopup(
  discordOAuthUrl.value,
  onLoginSuccess,
  onLoginError,
  'discord-oauth',
)
</script>
