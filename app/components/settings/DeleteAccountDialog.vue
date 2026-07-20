<template>
  <UModal
    v-model:open="openModel"
    :title="$t('settings.deleteAccount.title')"
    :ui="{ content: 'max-w-md' }"
  >
    <template #body>
      <div class="flex flex-col gap-4">
        <p class="text-sm text-muted">
          {{ $t('settings.deleteAccount.warning') }}
        </p>

        <!-- Typed misclick guard (FE-only — the API deletes on the call). -->
        <div class="flex flex-col gap-1.5">
          <label class="text-xs font-medium text-muted">
            {{ $t('settings.deleteAccount.confirmLabel') }}
          </label>
          <UInput
            v-model="confirmText"
            placeholder="DELETE"
            size="lg"
            autocomplete="off"
            class="w-full"
          />
        </div>

        <div
          v-if="serverError"
          class="flex flex-col gap-2"
        >
          <p class="text-sm text-error-600 dark:text-error-400">
            {{ serverError }}
          </p>
          <UButton
            v-if="isSubscriptionBlock"
            to="/pricing"
            color="neutral"
            variant="subtle"
            size="sm"
            icon="i-lucide-credit-card"
            class="cursor-pointer self-start"
          >
            {{ $t('settings.deleteAccount.manageSubscription') }}
          </UButton>
        </div>

        <div class="flex justify-end gap-2">
          <UButton
            color="neutral"
            variant="ghost"
            class="cursor-pointer"
            :disabled="submitting"
            @click="openModel = false"
          >
            {{ $t('watchlist.form.cancel') }}
          </UButton>
          <UButton
            color="error"
            :disabled="!isConfirmed"
            :loading="submitting"
            class="cursor-pointer"
            @click="handleDelete"
          >
            {{ $t('settings.deleteAccount.submit') }}
          </UButton>
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const props = defineProps<{ open: boolean }>()
const emit = defineEmits<{ 'update:open': [value: boolean] }>()

const { t } = useI18n()
const authStore = useAuthStore()
const toast = useToast()

const openModel = computed({
  get: () => props.open,
  set: value => {
    if (!value) resetForm()
    emit('update:open', value)
  },
})

const confirmText = ref('')
const serverError = ref<string | null>(null)
const isSubscriptionBlock = ref(false)
const submitting = ref(false)

// The contract requires the exact word DELETE — all caps, case-sensitive,
// trimmed — before the confirm button enables.
const isConfirmed = computed(() => confirmText.value.trim() === 'DELETE')

function resetForm() {
  confirmText.value = ''
  serverError.value = null
  isSubscriptionBlock.value = false
}

async function handleDelete() {
  if (!isConfirmed.value || submitting.value) return
  serverError.value = null
  isSubscriptionBlock.value = false
  submitting.value = true
  try {
    await authStore.deleteAccount()
    toast.add({
      title: t('settings.deleteAccount.deleted'),
      color: 'success',
    })
    await navigateTo('/', { replace: true })
  } catch (deleteError) {
    // 409 = active subscription blocks deletion — plain-string body, shown
    // verbatim with a route to the billing flow.
    isSubscriptionBlock.value
      = (deleteError as { statusCode?: number })?.statusCode === 409
    serverError.value = extractAlertErrorMessage(
      deleteError,
      t('settings.deleteAccount.genericError'),
    )
  } finally {
    submitting.value = false
  }
}
</script>
