<template>
  <div class="p-4 sm:p-6 max-w-2xl">
    <h1 class="text-2xl sm:text-3xl font-bold text-highlighted tracking-tight">
      {{ $t('settings.title') }}
    </h1>
    <p class="text-sm text-muted mt-1 mb-6">
      {{ $t('settings.subtitle') }}
    </p>

    <div class="space-y-4">
      <!-- Account -->
      <section class="rounded-xl border border-muted p-4">
        <h2 class="text-sm font-semibold text-highlighted mb-3">
          {{ $t('settings.account.title') }}
        </h2>
        <div class="flex items-center gap-3">
          <UAvatar
            :src="user?.avatarUrl ?? undefined"
            :text="avatarInitials"
            icon="i-lucide-user"
            size="lg"
          />
          <div class="min-w-0">
            <p class="text-sm font-semibold text-highlighted truncate">
              {{ displayName }}
            </p>
            <p class="text-xs text-muted truncate">
              {{ user?.email || $t('settings.account.discord') }}
            </p>
          </div>
          <SubscriptionBadge
            v-if="user?.plan"
            :plan="user.plan"
            class="ml-auto shrink-0"
          />
        </div>
      </section>

      <!-- Login methods (add email / link Discord) -->
      <SettingsLoginMethods />

      <!-- Report language -->
      <section class="rounded-xl border border-muted p-4">
        <h2 class="text-sm font-semibold text-highlighted">
          {{ $t('settings.language.title') }}
        </h2>
        <p class="text-xs text-muted mt-1 mb-3">
          {{ $t('settings.language.description') }}
        </p>
        <div class="flex items-center gap-3">
          <UButtonGroup>
            <UButton
              :color="auth.language === 'en' ? 'primary' : 'neutral'"
              :variant="auth.language === 'en' ? 'solid' : 'subtle'"
              :disabled="!!saving"
              class="cursor-pointer"
              @click="choose('en')"
            >
              {{ $t('settings.language.english') }}
            </UButton>
            <UButton
              :color="auth.language === 'cs' ? 'primary' : 'neutral'"
              :variant="auth.language === 'cs' ? 'solid' : 'subtle'"
              :disabled="!!saving"
              class="cursor-pointer"
              @click="choose('cs')"
            >
              {{ $t('settings.language.czech') }}
            </UButton>
          </UButtonGroup>
          <!-- Loading lives outside the group so the buttons keep a stable size. -->
          <span
            v-if="saving"
            class="inline-flex items-center gap-1.5 text-xs text-muted"
          >
            <UIcon
              name="i-lucide-loader-2"
              class="size-4 animate-spin"
            />
            {{ $t('settings.language.saving') }}
          </span>
        </div>
      </section>

      <!-- Security -->
      <section class="rounded-xl border border-muted p-4">
        <h2 class="text-sm font-semibold text-highlighted mb-3">
          {{ $t('settings.security.title') }}
        </h2>
        <!-- An email login implies a password (register or link/email set it). -->
        <UButton
          v-if="auth.hasEmailLogin"
          color="neutral"
          variant="subtle"
          icon="i-lucide-key"
          class="cursor-pointer"
          @click="changePasswordOpen = true"
        >
          {{ $t('settings.security.changePassword') }}
        </UButton>
        <p
          v-else
          class="text-sm text-muted"
        >
          {{ $t('settings.security.discordNote') }}
        </p>
      </section>

      <!-- Links: Usage + Subscription live on their own pages -->
      <section class="rounded-xl border border-muted divide-y divide-muted overflow-hidden">
        <NuxtLink
          to="/usage"
          class="flex items-center gap-3 p-4 hover:bg-elevated transition-colors cursor-pointer"
        >
          <UIcon
            name="i-lucide-bar-chart-3"
            class="size-5 text-dimmed shrink-0"
          />
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium text-highlighted">
              {{ $t('settings.links.usage') }}
            </p>
            <p class="text-xs text-muted">
              {{ $t('settings.links.usageHint') }}
            </p>
          </div>
          <UIcon
            name="i-lucide-chevron-right"
            class="size-4 text-dimmed shrink-0"
          />
        </NuxtLink>
        <NuxtLink
          to="/pricing"
          class="flex items-center gap-3 p-4 hover:bg-elevated transition-colors cursor-pointer"
        >
          <UIcon
            name="i-lucide-credit-card"
            class="size-5 text-dimmed shrink-0"
          />
          <div class="min-w-0 flex-1">
            <p class="text-sm font-medium text-highlighted">
              {{ $t('settings.links.subscription') }}
            </p>
            <p class="text-xs text-muted">
              {{ $t('settings.links.subscriptionHint') }}
            </p>
          </div>
          <UIcon
            name="i-lucide-chevron-right"
            class="size-4 text-dimmed shrink-0"
          />
        </NuxtLink>
      </section>

      <!-- Danger zone -->
      <section class="rounded-xl border border-error-500/40 p-4">
        <h2 class="text-sm font-semibold text-error-600 dark:text-error-400">
          {{ $t('settings.deleteAccount.sectionTitle') }}
        </h2>
        <p class="text-xs text-muted mt-1 mb-3">
          {{ $t('settings.deleteAccount.sectionDescription') }}
        </p>
        <UButton
          color="error"
          variant="subtle"
          icon="i-lucide-trash-2"
          class="cursor-pointer"
          @click="deleteAccountOpen = true"
        >
          {{ $t('settings.deleteAccount.button') }}
        </UButton>
      </section>
    </div>

    <ChangePasswordDialog v-model:open="changePasswordOpen" />
    <SettingsDeleteAccountDialog v-model:open="deleteAccountOpen" />
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({ layout: 'default' })

const { t } = useI18n()
const auth = useAuthStore()
const toast = useToast()

const user = computed(() => auth.user)
const changePasswordOpen = ref(false)
const deleteAccountOpen = ref(false)
const saving = ref<'en' | 'cs' | null>(null)

const displayName = computed(
  () => auth.user?.globalName ?? auth.user?.username ?? '',
)

const avatarInitials = computed(() => {
  const name = displayName.value
  if (!name) return undefined
  return name.slice(0, 2).toUpperCase()
})

// Persist the report-language preference server-side (does not change the UI).
async function choose(language: 'en' | 'cs') {
  if (auth.language === language || saving.value) return
  saving.value = language
  const ok = await auth.setLanguage(language)
  saving.value = null
  toast.add({
    title: ok ? t('settings.language.saved') : t('settings.language.failed'),
    color: ok ? 'success' : 'error',
    icon: ok ? 'i-lucide-check' : 'i-lucide-alert-triangle',
  })
}

useSeoMeta({ title: () => t('settings.title') })
</script>
