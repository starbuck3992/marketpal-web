<template>
  <UDashboardGroup>
    <UDashboardPanel>
      <template #header>
        <UDashboardNavbar
          :toggle="false"
          :ui="{ center: 'flex flex-1 justify-center' }"
        >
          <template #left>
            <div class="flex flex-row items-center gap-2">
              <NuxtImg
                src="/images/logo-black.png"
                alt="MarketPal"
                class="size-8 dark:hidden"
              />
              <NuxtImg
                src="/images/logo-white.png"
                alt="MarketPal"
                class="size-8 hidden dark:block"
              />
              <h1
                class="hidden sm:block text-xl sm:text-2xl font-bold text-highlighted tracking-tight"
              >
                MarketPal
              </h1>
            </div>
          </template>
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

const { hooks } = useNuxtApp()
const { discordOAuthUrl } = useAuthConfig()
const authStore = useAuthStore()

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
