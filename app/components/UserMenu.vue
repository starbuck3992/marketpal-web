<template>
  <UPopover v-model:open="popoverOpen">
    <UButton
      color="neutral"
      variant="ghost"
      class="rounded-full cursor-pointer"
    >
      <UAvatar
        :src="authStore.user?.avatarUrl ?? undefined"
        :text="avatarInitials"
        icon="i-lucide-user"
        size="sm"
      />
    </UButton>

    <template #content>
      <div class="p-4 w-56">
        <div class="mb-3 pb-3 border-b border-muted">
          <p class="font-medium text-sm text-toned">
            {{ displayName }}
          </p>
          <SubscriptionBadge
            v-if="authStore.user?.plan"
            :plan="authStore.user.plan"
            class="mt-1"
          />
        </div>

        <div class="flex flex-col gap-1">
          <UButton
            block
            color="neutral"
            variant="ghost"
            icon="i-lucide-settings"
            class="justify-start cursor-pointer"
            @click="
              () => {
                popoverOpen = false
                navigateTo('/settings')
              }
            "
          >
            {{ $t('user.settings') }}
          </UButton>
          <UButton
            block
            color="neutral"
            variant="ghost"
            icon="i-lucide-credit-card"
            class="justify-start cursor-pointer"
            @click="
              () => {
                popoverOpen = false
                navigateTo('/pricing')
              }
            "
          >
            {{ $t('user.subscription') }}
          </UButton>
          <UButton
            v-if="authStore.user?.email"
            block
            color="neutral"
            variant="ghost"
            icon="i-lucide-key"
            class="justify-start cursor-pointer"
            @click="
              () => {
                popoverOpen = false
                changePasswordOpen = true
              }
            "
          >
            {{ $t('user.changePassword') }}
          </UButton>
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
      </div>
    </template>
  </UPopover>

  <ChangePasswordDialog v-model:open="changePasswordOpen" />
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const popoverOpen = ref(false)
const changePasswordOpen = ref(false)

const displayName = computed(
  () => authStore.user?.globalName ?? authStore.user?.username ?? '',
)

const avatarInitials = computed(() => {
  const name = displayName.value
  if (!name) return undefined
  return name.slice(0, 2).toUpperCase()
})
</script>
