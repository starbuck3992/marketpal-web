<template>
  <span
    class="text-center inline-flex items-center justify-center select-none self-center align-middle bg-elevated size-5 text-xs shrink-0"
  >
    <img
      v-if="props.url && !logoLoadError"
      width="20"
      height="20"
      :src="props.url"
      loading="lazy"
      class="h-full w-full object-contain"
      alt="logo"
      @error="onLoadImageError"
    >
    <span
      v-else
      class="h-full w-full rounded-md bg-gradient-to-br from-primary-500 to-primary-600 text-sm font-bold text-white shadow-sm flex items-center justify-center"
    >
      {{ fallbackLogo }}
    </span>
  </span>
</template>

<script setup lang="ts">
const props = defineProps<{
  url: string | null
  symbol: string
}>()

const logoLoadError = ref(false)
const fallbackLogo = computed(() => props.symbol?.charAt(0) || 'C')

function onLoadImageError() {
  logoLoadError.value = true
}
</script>
