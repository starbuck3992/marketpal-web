<template>
  <section class="rounded-xl border border-muted p-4">
    <h2 class="text-sm font-semibold text-highlighted">
      {{ $t('settings.loginMethods.title') }}
    </h2>
    <p class="text-xs text-muted mt-1 mb-3">
      {{ $t('settings.loginMethods.description') }}
    </p>

    <div class="divide-y divide-muted">
      <!-- Email login -->
      <div class="flex items-center gap-3 py-3">
        <UIcon
          name="i-lucide-mail"
          class="size-5 text-dimmed shrink-0"
        />
        <div class="min-w-0 flex-1">
          <p class="text-sm font-medium text-highlighted">
            {{ $t('settings.loginMethods.email') }}
          </p>
          <p class="text-xs text-muted truncate">
            {{ user?.email ?? $t('settings.loginMethods.emailNotSet') }}
          </p>
        </div>
        <UBadge
          v-if="user?.email"
          color="success"
          variant="subtle"
          size="sm"
          class="shrink-0"
        >
          {{ $t('settings.loginMethods.linked') }}
        </UBadge>
        <UButton
          v-else
          color="neutral"
          variant="subtle"
          size="sm"
          icon="i-lucide-plus"
          class="cursor-pointer shrink-0"
          @click="addEmailOpen = true"
        >
          {{ $t('settings.loginMethods.addEmail') }}
        </UButton>
      </div>

      <!-- Discord login -->
      <div class="flex items-center gap-3 py-3">
        <UIcon
          name="i-simple-icons-discord"
          class="size-5 text-dimmed shrink-0"
        />
        <div class="min-w-0 flex-1">
          <p class="text-sm font-medium text-highlighted">
            {{ $t('settings.loginMethods.discord') }}
          </p>
          <p class="text-xs text-muted truncate">
            {{ discordIdentity }}
          </p>
        </div>
        <UBadge
          v-if="user?.discordId"
          color="success"
          variant="subtle"
          size="sm"
          class="shrink-0"
        >
          {{ $t('settings.loginMethods.linked') }}
        </UBadge>
        <UButton
          v-else
          color="neutral"
          variant="subtle"
          size="sm"
          icon="i-lucide-link"
          :loading="linkingDiscord"
          class="cursor-pointer shrink-0"
          @click="handleLinkDiscord"
        >
          {{ $t('settings.loginMethods.linkDiscord') }}
        </UButton>
      </div>
    </div>

    <!-- No-merge rule: a 409 here is resolved by deleting the other account. -->
    <p class="text-xs text-dimmed mt-2">
      {{ $t('settings.loginMethods.noMergeNote') }}
    </p>

    <SettingsAddEmailDialog v-model:open="addEmailOpen" />
  </section>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const { t } = useI18n()
const auth = useAuthStore()
const toast = useToast()
const { discordLinkOAuthUrl } = useAuthConfig()

const user = computed(() => auth.user)
const addEmailOpen = ref(false)
const linkingDiscord = ref(false)

const discordIdentity = computed(() => {
  if (!user.value?.discordId) return t('settings.loginMethods.discordNotLinked')
  return user.value.globalName ?? user.value.username
})

// Same OAuth popup as the login flow, but with state=link — the callback then
// POSTs /auth/link/discord and reports the plain-string 409 body on failure.
const { openPopup } = usePopup<unknown, { message?: string | null }>(
  discordLinkOAuthUrl.value,
  onLinkSuccess,
  onLinkError,
  'discord-oauth-link',
)

function handleLinkDiscord() {
  linkingDiscord.value = true
  openPopup()
}

async function onLinkSuccess() {
  // Refresh the whole user — discordId/globalName/avatarUrl and possibly
  // patreonMember/plan changed (the Patreon guild role is honored on link).
  await auth.refreshUser()
  linkingDiscord.value = false
  toast.add({
    title: t('settings.loginMethods.discordLinked'),
    color: 'success',
  })
}

function onLinkError(payload?: { message?: string | null }) {
  linkingDiscord.value = false
  toast.add({
    title: payload?.message || t('settings.loginMethods.genericError'),
    color: 'error',
  })
}
</script>
