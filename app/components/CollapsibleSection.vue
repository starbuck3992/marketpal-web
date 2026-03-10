<template>
  <div class="space-y-4 pt-4">
    <div class="flex items-center justify-between">
      <button
        class="flex items-center gap-2 group cursor-pointer"
        @click="toggle"
      >
        <UIcon
          name="i-lucide-chevron-down"
          class="size-4 text-dimmed transition-transform duration-200"
          :class="{ '-rotate-90': !isOpen }"
        />
        <h2
          class="text-base font-semibold text-highlighted group-hover:text-primary-500 transition-colors"
        >
          {{ title }}
        </h2>
      </button>
      <UButton
        v-if="viewMode && isOpen"
        :icon="viewMode === 'chart' ? 'i-lucide-table' : 'i-lucide-bar-chart-3'"
        variant="ghost"
        color="neutral"
        size="xs"
        class="cursor-pointer"
        @click="$emit('toggleView')"
      >
        {{
          viewMode === 'chart' ? $t('stockDetail.tabs.tableView') : $t('stockDetail.tabs.chartView')
        }}
      </UButton>
    </div>

    <Transition name="collapse">
      <div v-show="isOpen">
        <slot />
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
const props = defineProps<{
  title: string
  storageKey: string
  viewMode?: 'chart' | 'table'
}>()

defineEmits<{ toggleView: [] }>()

const isOpen = ref(true)

onMounted(() => {
  const saved = localStorage.getItem(props.storageKey)
  if (saved !== null) isOpen.value = saved === 'true'
})

function toggle() {
  isOpen.value = !isOpen.value
  localStorage.setItem(props.storageKey, String(isOpen.value))
}
</script>

<style scoped>
.collapse-enter-active,
.collapse-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}
.collapse-enter-from,
.collapse-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
