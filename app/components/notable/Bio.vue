<template>
  <div class="bg-elevated rounded-xl p-5 sm:p-6">
    <h3 class="text-sm font-medium text-muted mb-3">
      {{ $t('notableInvestors.bio.title') }}
    </h3>
    <p
      class="text-sm text-toned leading-relaxed whitespace-pre-line"
      :class="{ 'line-clamp-6': isClampable && !expanded }"
    >
      {{ text }}
    </p>
    <button
      v-if="isClampable"
      class="text-xs text-primary-500 hover:text-primary-600 mt-2 cursor-pointer font-medium"
      @click="expanded = !expanded"
    >
      {{ expanded ? $t('stockDetail.showLess') : $t('notableInvestors.bio.readMore') }}
    </button>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  text: string
}>()

const expanded = ref(false)

// No way to measure rendered line count cheaply, so fall back to a length
// heuristic for whether the read-more toggle is worth showing.
const isClampable = computed(() => props.text.length > 280)
</script>
