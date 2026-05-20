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
            :icon="
              hasStripeSubscription
                ? 'i-lucide-settings'
                : 'i-lucide-credit-card'
            "
            class="justify-start cursor-pointer"
            :loading="portalLoading"
            @click="handleSubscriptionClick"
          >
            {{
              hasStripeSubscription
                ? $t("user.managePlan")
                : $t("user.subscription")
            }}
          </UButton>
          <UButton
            v-if="authStore.user?.email"
            block
            color="neutral"
            variant="ghost"
            icon="i-lucide-key"
            class="justify-start cursor-pointer"
            @click="
              popoverOpen = false;
              changePasswordOpen = true;
            "
          >
            {{ $t("user.changePassword") }}
          </UButton>
          <UButton
            block
            color="neutral"
            variant="ghost"
            icon="i-lucide-log-out"
            class="justify-start cursor-pointer"
            @click="authStore.logout"
          >
            {{ $t("user.logout") }}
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
const config = useRuntimeConfig()
const popoverOpen = ref(false)
const changePasswordOpen = ref(false)
const portalLoading = ref(false)

const displayName = computed(
  () => authStore.user?.globalName ?? authStore.user?.username ?? '',
)

const avatarInitials = computed(() => {
  const name = displayName.value
  if (!name) return undefined
  return name.slice(0, 2).toUpperCase()
})

const hasStripeSubscription = computed(() => {
  const user = authStore.user
  if (!user?.plan) return false
  if (user.patreonMember && user.plan === 'Tier1') return false
  return true
})

function handleSubscriptionClick() {
  popoverOpen.value = false
  if (hasStripeSubscription.value) {
    openPortal()
  } else {
    navigateTo('/pricing')
  }
}

async function openPortal() {
  portalLoading.value = true
  try {
    const { url } = await $fetch<{ url: string }>('/subscriptions/portal', {
      baseURL: config.public.apiBase,
      method: 'POST',
      credentials: 'include',
      body: {
        returnUrl: `${window.location.origin}/pricing?portal_return=true`,
      },
    })
    window.location.href = url
  } catch {
    portalLoading.value = false
  }
}
</script>
