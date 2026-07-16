<template>
  <UModal
    v-model:open="openModel"
    :title="$t('settings.loginMethods.addEmailTitle')"
    :ui="{ content: 'max-w-md' }"
  >
    <template #body>
      <UForm
        :schema="schema"
        :state="state"
        :on-submit="handleSubmit"
        class="flex flex-col gap-4"
      >
        <UFormField
          name="email"
          class="w-full"
        >
          <UInput
            v-model="state.email"
            type="email"
            :placeholder="$t('settings.loginMethods.emailPlaceholder')"
            size="lg"
            autocomplete="email"
            class="w-full"
          />
        </UFormField>

        <UFormField
          name="password"
          class="w-full"
        >
          <UInput
            v-model="state.password"
            :type="showPassword ? 'text' : 'password'"
            :placeholder="$t('settings.loginMethods.passwordPlaceholder')"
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

        <UFormField
          name="confirmPassword"
          class="w-full"
        >
          <UInput
            v-model="state.confirmPassword"
            :type="showConfirm ? 'text' : 'password'"
            :placeholder="$t('settings.loginMethods.confirmPasswordPlaceholder')"
            size="lg"
            autocomplete="new-password"
            class="w-full"
          >
            <template #trailing>
              <UButton
                :icon="showConfirm ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                color="neutral"
                variant="link"
                size="xs"
                tabindex="-1"
                class="cursor-pointer"
                @click="showConfirm = !showConfirm"
              />
            </template>
          </UInput>
        </UFormField>

        <p
          v-if="serverError"
          class="text-sm text-error-600 dark:text-error-400"
        >
          {{ serverError }}
        </p>

        <div class="flex justify-end gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            class="cursor-pointer"
            @click="openModel = false"
          >
            {{ $t('watchlist.form.cancel') }}
          </UButton>
          <UButton
            type="submit"
            :loading="submitting"
            class="cursor-pointer"
          >
            {{ $t('settings.loginMethods.addEmailSubmit') }}
          </UButton>
        </div>
      </UForm>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { createLinkEmailSchema } from '~/schemas/auth'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const { t } = useI18n()
const authStore = useAuthStore()
const toast = useToast()

const schema = computed(() => createLinkEmailSchema(t))

const openModel = computed({
  get: () => props.open,
  set: value => {
    if (!value) resetForm()
    emit('update:open', value)
  },
})

const state = reactive({
  email: '',
  password: '',
  confirmPassword: '',
})
const serverError = ref<string | null>(null)
const submitting = ref(false)
const showPassword = ref(false)
const showConfirm = ref(false)

function resetForm() {
  state.email = ''
  state.password = ''
  state.confirmPassword = ''
  serverError.value = null
  showPassword.value = false
  showConfirm.value = false
}

async function handleSubmit() {
  serverError.value = null
  submitting.value = true
  try {
    await authStore.linkEmail(state.email, state.password)
    toast.add({
      title: t('settings.loginMethods.emailLinked'),
      color: 'success',
    })
    openModel.value = false
  } catch (linkError) {
    // The 400/409 body is a plain message string — surface it verbatim
    // (same contract as the alerts endpoints, hence the shared extractor).
    serverError.value = extractAlertErrorMessage(
      linkError,
      t('settings.loginMethods.genericError'),
    )
  } finally {
    submitting.value = false
  }
}
</script>
