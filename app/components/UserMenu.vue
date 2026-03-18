<template>
  <UPopover>
    <UButton
      color="neutral"
      variant="ghost"
      class="rounded-full cursor-pointer"
    >
      <UAvatar
        :src="authStore.user?.avatarUrl ?? undefined"
        icon="i-lucide-user"
        size="sm"
      />
    </UButton>

    <template #content>
      <div class="p-4 w-56">
        <div class="mb-3 pb-3 border-b border-muted">
          <p class="font-medium text-sm text-toned">
            {{ authStore.user?.globalName }}
          </p>
        </div>
        <UButton
          block
          color="neutral"
          variant="ghost"
          icon="i-lucide-log-out"
          class="justify-start cursor-pointer"
          @click="authStore.logout"
        >
          {{ $t('user.logout') }}
        </UButton>
      </div>
    </template>
  </UPopover>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
</script>
