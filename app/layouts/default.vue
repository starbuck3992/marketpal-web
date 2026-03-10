<template>
  <UDashboardGroup>
    <UDashboardPanel>
      <template #header>
        <UDashboardNavbar
          :toggle="false"
          :ui="{ center: 'flex flex-1 justify-center' }"
        >
          <UDashboardSearchButton
            :label="$t('search.placeholder')"
            class="w-full max-w-2xl cursor-pointer"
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
const { hooks } = useNuxtApp()

function openSearch() {
  hooks.callHook('dashboard:search:toggle')
}
</script>
