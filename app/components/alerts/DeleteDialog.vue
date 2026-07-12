<template>
  <UModal
    v-model:open="openModel"
    :title="t('alerts.delete.title')"
    :ui="{ content: 'max-w-md' }"
  >
    <template #body>
      <p class="text-sm text-muted mb-6">
        {{ t('alerts.delete.description', { name: alertName }) }}
      </p>
      <div class="flex justify-end gap-2">
        <UButton
          color="neutral"
          variant="ghost"
          class="cursor-pointer"
          :disabled="submitting"
          @click="openModel = false"
        >
          {{ t('alerts.create.cancel') }}
        </UButton>
        <UButton
          color="error"
          class="cursor-pointer"
          :loading="submitting"
          @click="emit('confirm')"
        >
          {{ t('alerts.delete.submit') }}
        </UButton>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const props = defineProps<{
  open: boolean
  alertName: string
  submitting?: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  'confirm': []
}>()

const { t } = useI18n()

const openModel = computed({
  get: () => props.open,
  set: next => emit('update:open', next),
})
</script>
