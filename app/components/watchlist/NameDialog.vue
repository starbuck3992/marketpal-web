<template>
  <UModal
    v-model:open="openModel"
    :title="title"
    :ui="{ content: 'max-w-md' }"
  >
    <template #body>
      <form
        class="flex flex-col gap-4"
        @submit.prevent="handleSubmit"
      >
        <UInput
          ref="inputRef"
          v-model="name"
          :placeholder="$t('watchlist.create.namePlaceholder')"
          size="lg"
          :maxlength="50"
          autofocus
        />
        <p
          v-if="error"
          class="text-sm text-error-600 dark:text-error-400"
        >
          {{ error }}
        </p>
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
            type="submit"
            color="primary"
            class="cursor-pointer"
            :loading="submitting"
            :disabled="!isValid || submitting"
          >
            {{ submitLabel }}
          </UButton>
        </div>
      </form>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const props = defineProps<{
  open: boolean
  mode: 'create' | 'rename'
  initialName?: string
  submitting?: boolean
  error?: string | null
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  submit: [name: string]
}>()

const { t } = useI18n()

const openModel = computed({
  get: () => props.open,
  set: v => emit('update:open', v),
})

const name = ref('')

const title = computed(() =>
  props.mode === 'create' ? t('watchlist.create.title') : t('watchlist.rename.title'),
)

const submitLabel = computed(() =>
  props.mode === 'create' ? t('watchlist.create.submit') : t('watchlist.rename.submit'),
)

const isValid = computed(() => {
  const trimmed = name.value.trim()
  return trimmed.length >= 1 && trimmed.length <= 50
})

watch(
  () => props.open,
  (v) => {
    if (v) name.value = props.initialName ?? ''
  },
)

function handleSubmit() {
  if (!isValid.value) return
  emit('submit', name.value.trim())
}
</script>
