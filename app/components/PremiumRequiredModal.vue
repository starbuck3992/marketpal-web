<template>
  <UModal
    v-model:open="premiumGate.show.value"
    :title="$t('premiumRequired.title')"
    :ui="{ content: 'max-w-sm' }"
  >
    <template #body>
      <div class="flex flex-col items-center text-center gap-4 py-2">
        <div class="rounded-full bg-warning-100 dark:bg-warning-900/30 p-3">
          <UIcon name="i-lucide-crown" class="size-8 text-warning-500" />
        </div>

        <p class="text-sm text-toned">
          {{ $t('premiumRequired.description') }}
        </p>

        <div class="flex gap-2 w-full">
          <UButton
            block
            color="neutral"
            variant="outline"
            class="cursor-pointer"
            @click="premiumGate.dismiss()"
          >
            {{ $t('premiumRequired.dismiss') }}
          </UButton>
          <UButton
            block
            class="cursor-pointer"
            @click="goToPricing"
          >
            {{ $t('premiumRequired.upgrade') }}
          </UButton>
        </div>
      </div>
    </template>
  </UModal>
</template>

<script setup lang="ts">
const premiumGate = usePremiumGate()

function goToPricing() {
  premiumGate.dismiss()
  navigateTo('/pricing')
}
</script>
