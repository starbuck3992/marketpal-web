<template>
  <UPopover>
    <UButton color="neutral" variant="ghost" class="rounded-full cursor-pointer">
      <UAvatar icon="i-lucide-user" size="sm" />
    </UButton>

    <template #content>
      <div class="p-4 w-56">
        <div class="mb-3 pb-3 border-b border-zinc-200 dark:border-zinc-800">
          <p class="font-medium text-sm text-zinc-700 dark:text-zinc-200">
            Demo uživatel
          </p>
          <p class="text-xs text-zinc-500 dark:text-zinc-400">
            demo@marketpal.app
          </p>
        </div>
        <UButton
          block
          color="neutral"
          variant="ghost"
          icon="i-lucide-log-out"
          class="justify-start cursor-pointer"
          @click="logout"
        >
          {{ t('user.logout') }}
        </UButton>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
const { t } = useI18n()

function logout() {
  navigateTo('/')
}
</script>
