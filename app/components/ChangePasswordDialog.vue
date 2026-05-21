<template>
  <UModal
    v-model:open="openModel"
    :title="$t('user.changePassword')"
    :ui="{ content: 'max-w-md' }"
  >
    <template #body>
      <UForm
        :schema="schema"
        :state="state"
        :on-submit="handleSubmit"
        class="flex flex-col gap-4"
      >
        <UFormField name="currentPassword" class="w-full">
          <UInput
            v-model="state.currentPassword"
            :type="showCurrent ? 'text' : 'password'"
            :placeholder="$t('user.currentPassword')"
            size="lg"
            autocomplete="current-password"
          >
            <template #trailing>
              <UButton
                :icon="showCurrent ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                color="neutral"
                variant="link"
                size="xs"
                tabindex="-1"
                class="cursor-pointer"
                @click="showCurrent = !showCurrent"
              />
            </template>
          </UInput>
        </UFormField>

        <UFormField name="newPassword" class="w-full">
          <UInput
            v-model="state.newPassword"
            :type="showNew ? 'text' : 'password'"
            :placeholder="$t('user.newPassword')"
            size="lg"
            autocomplete="new-password"
          >
            <template #trailing>
              <UButton
                :icon="showNew ? 'i-lucide-eye-off' : 'i-lucide-eye'"
                color="neutral"
                variant="link"
                size="xs"
                tabindex="-1"
                class="cursor-pointer"
                @click="showNew = !showNew"
              />
            </template>
          </UInput>
        </UFormField>

        <UFormField name="confirmPassword" class="w-full">
          <UInput
            v-model="state.confirmPassword"
            :type="showConfirm ? 'text' : 'password'"
            :placeholder="$t('user.confirmPassword')"
            size="lg"
            autocomplete="new-password"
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
            {{ $t('user.changePassword') }}
          </UButton>
        </div>
      </UForm>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import { createChangePasswordSchema } from '~/schemas/auth'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const { t } = useI18n()
const authStore = useAuthStore()
const toast = useToast()

const schema = computed(() => createChangePasswordSchema(t))

const openModel = computed({
  get: () => props.open,
  set: v => {
    if (!v) resetForm()
    emit('update:open', v)
  },
})

const state = reactive({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
})
const serverError = ref<string | null>(null)
const submitting = ref(false)
const showCurrent = ref(false)
const showNew = ref(false)
const showConfirm = ref(false)

function resetForm() {
  state.currentPassword = ''
  state.newPassword = ''
  state.confirmPassword = ''
  serverError.value = null
  showCurrent.value = false
  showNew.value = false
  showConfirm.value = false
}

async function handleSubmit() {
  serverError.value = null
  submitting.value = true
  try {
    const errorKey = await authStore.changePassword(
      state.currentPassword,
      state.newPassword,
    )
    if (errorKey) {
      serverError.value = t(errorKey)
      return
    }

    toast.add({ title: t('user.passwordChanged'), color: 'success' })
    openModel.value = false
  } finally {
    submitting.value = false
  }
}
</script>
