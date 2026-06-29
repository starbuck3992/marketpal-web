<template>
  <div class="w-full max-w-md">
    <h3 class="mb-5 text-lg font-semibold text-white text-center">
      {{ mode === 'login' ? $t('landing.loginHeading') : $t('landing.registerHeading') }}
    </h3>

    <div class="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-md">
      <!-- Login / Register tabs -->
      <div class="mb-5 flex rounded-lg border border-white/10 overflow-hidden">
        <button
          type="button"
          class="flex-1 py-2 text-sm font-medium transition-all cursor-pointer"
          :class="mode === 'login' ? 'bg-white/10 text-white' : 'text-primary-200/40 hover:text-primary-200/60'"
          @click="switchTo('login')"
        >
          {{ $t('landing.loginBtn') }}
        </button>
        <button
          type="button"
          class="flex-1 py-2 text-sm font-medium transition-all cursor-pointer"
          :class="mode === 'register' ? 'bg-white/10 text-white' : 'text-primary-200/40 hover:text-primary-200/60'"
          @click="switchTo('register')"
        >
          {{ $t('landing.registerBtn') }}
        </button>
      </div>

      <!-- Login form -->
      <UForm
        v-if="mode === 'login'"
        :schema="loginFormSchema"
        :state="loginState"
        :on-submit="handleLogin"
        class="space-y-3"
      >
        <UFormField name="email">
          <UInput
            v-model="loginState.email"
            type="email"
            :placeholder="$t('landing.emailPlaceholder')"
            icon="i-lucide-mail"
            size="lg"
            autocomplete="email"
            class="w-full"
          />
        </UFormField>

        <UFormField name="password">
          <UInput
            v-model="loginState.password"
            :type="showPassword ? 'text' : 'password'"
            :placeholder="$t('landing.passwordPlaceholder')"
            icon="i-lucide-lock"
            size="lg"
            autocomplete="current-password"
            class="w-full"
          >
            <template #trailing>
              <UButton
                :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                color="neutral"
                variant="link"
                size="xs"
                tabindex="-1"
                class="cursor-pointer"
                @click="showPassword = !showPassword"
              />
            </template>
          </UInput>
        </UFormField>

        <p
          v-if="serverError"
          class="text-sm text-error-400"
        >
          {{ serverError }}
        </p>

        <UButton
          type="submit"
          block
          size="lg"
          :loading="loading"
          class="cursor-pointer"
        >
          {{ $t('landing.loginBtn') }}
        </UButton>
      </UForm>

      <!-- Register form -->
      <UForm
        v-else
        :schema="registerFormSchema"
        :state="registerState"
        :on-submit="handleRegister"
        class="space-y-3"
      >
        <UFormField name="email">
          <UInput
            v-model="registerState.email"
            type="email"
            :placeholder="$t('landing.emailPlaceholder')"
            icon="i-lucide-mail"
            size="lg"
            autocomplete="email"
            class="w-full"
          />
        </UFormField>

        <UFormField name="username">
          <UInput
            v-model="registerState.username"
            :placeholder="$t('landing.usernamePlaceholder')"
            icon="i-lucide-user"
            size="lg"
            :maxlength="32"
            autocomplete="username"
            class="w-full"
          />
        </UFormField>

        <UFormField name="password">
          <UInput
            v-model="registerState.password"
            :type="showPassword ? 'text' : 'password'"
            :placeholder="$t('landing.passwordPlaceholder')"
            icon="i-lucide-lock"
            size="lg"
            autocomplete="new-password"
            class="w-full"
          >
            <template #trailing>
              <UButton
                :icon="showPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                color="neutral"
                variant="link"
                size="xs"
                tabindex="-1"
                class="cursor-pointer"
                @click="showPassword = !showPassword"
              />
            </template>
          </UInput>
        </UFormField>

        <UFormField name="confirmPassword">
          <UInput
            v-model="registerState.confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            :placeholder="$t('user.confirmPassword')"
            icon="i-lucide-lock"
            size="lg"
            autocomplete="new-password"
            class="w-full"
          >
            <template #trailing>
              <UButton
                :icon="showConfirmPassword ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                color="neutral"
                variant="link"
                size="xs"
                tabindex="-1"
                class="cursor-pointer"
                @click="showConfirmPassword = !showConfirmPassword"
              />
            </template>
          </UInput>
        </UFormField>

        <p
          v-if="serverError"
          class="text-sm text-error-400"
        >
          {{ serverError }}
        </p>

        <UButton
          type="submit"
          block
          size="lg"
          :loading="loading"
          class="cursor-pointer"
        >
          {{ $t('landing.registerBtn') }}
        </UButton>
      </UForm>

      <!-- Divider -->
      <div class="my-5 flex items-center gap-3">
        <div class="h-px flex-1 bg-white/10" />
        <span class="text-xs text-primary-200/30 uppercase tracking-wider">
          {{ $t('landing.or') }}
        </span>
        <div class="h-px flex-1 bg-white/10" />
      </div>

      <!-- Discord login -->
      <UButton
        block
        size="lg"
        icon="i-simple-icons-discord"
        class="landing-discord-btn cursor-pointer"
        @click="handleDiscordLogin"
      >
        {{ $t('landing.discordCta') }}
      </UButton>

      <p
        v-if="discordError"
        class="mt-3 text-sm text-error-400 text-center"
      >
        {{ discordError }}
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { createLoginSchema, createRegisterSchema } from '~/schemas/auth'

const { t } = useI18n()
const authStore = useAuthStore()
const { discordOAuthUrl } = useAuthConfig()

const mode = ref<'login' | 'register'>('login')
const loading = ref(false)
const serverError = ref<string | null>(null)
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const discordError = ref<string | null>(null)

const loginFormSchema = computed(() => createLoginSchema(t))
const registerFormSchema = computed(() => createRegisterSchema(t))

const loginState = reactive({
  email: '',
  password: '',
})

const registerState = reactive({
  email: '',
  username: '',
  password: '',
  confirmPassword: '',
})

function switchTo(target: 'login' | 'register') {
  if (mode.value === target) return
  mode.value = target
  serverError.value = null
  showPassword.value = false
  showConfirmPassword.value = false
}

async function handleLogin() {
  serverError.value = null
  loading.value = true
  try {
    const errorKey = await authStore.loginWithEmail(
      loginState.email, loginState.password,
    )
    if (errorKey) {
      serverError.value = t(errorKey)
      return
    }
    await authStore.refreshUser()
    navigateTo('/dashboard', { replace: true })
  } finally {
    loading.value = false
  }
}

async function handleRegister() {
  serverError.value = null
  loading.value = true
  try {
    const errorKey = await authStore.registerWithEmail(
      registerState.email, registerState.password, registerState.username,
    )
    if (errorKey) {
      serverError.value = t(errorKey)
      return
    }
    await authStore.refreshUser()
    navigateTo('/dashboard', { replace: true })
  } finally {
    loading.value = false
  }
}

const onDiscordSuccess = async () => {
  discordError.value = null
  await authStore.refreshUser()
  navigateTo('/dashboard', { replace: true })
}

const onDiscordError = () => {
  discordError.value = t('auth.errors.generic')
}

const { openPopup } = usePopup(
  discordOAuthUrl.value,
  onDiscordSuccess,
  onDiscordError,
  'discord-oauth',
)

function handleDiscordLogin() {
  discordError.value = null
  openPopup()
}
</script>
