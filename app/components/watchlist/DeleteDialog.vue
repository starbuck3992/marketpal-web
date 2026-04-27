<template>
  <UModal
    v-model:open="openModel"
    :title="$t('watchlist.delete.title')"
    :ui="{ content: 'max-w-md' }"
  >
    <template #body>
      <p class="text-sm text-muted mb-6">
        {{ $t('watchlist.delete.description', { name: watchlistName }) }}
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
          color="error"
          class="cursor-pointer"
          :loading="submitting"
          @click="$emit('confirm')"
        >
          {{ $t('watchlist.delete.submit') }}
        </UButton>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const props = defineProps<{
  open: boolean
  watchlistName: string
  submitting?: boolean
}>()

const emit = defineEmits<{
  'update:open': [value: boolean]
  confirm: []
}>()

const openModel = computed({
  get: () => props.open,
  set: v => emit('update:open', v),
})
</script>
